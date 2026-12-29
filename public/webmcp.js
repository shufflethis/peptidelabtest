(function () {
  var INDEX_URL = '/data/agent-index.json';
  var cachePromise = null;

  function loadIndex(signal) {
    if (!cachePromise) {
      cachePromise = fetch(INDEX_URL, { credentials: 'same-origin', signal: signal }).then(function (res) {
        if (!res.ok) throw new Error('Failed to load agent index: ' + res.status);
        return res.json();
      });
    }
    return cachePromise;
  }

  function asText(obj) {
    return { content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] };
  }

  var tools = [
    {
      name: 'search_vendors',
      description: 'Search audited research-use-only peptide vendors in the EU and US by region, name, minimum score, or partner status.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Optional shop name, slug, country or testing lab substring' },
          region: { type: 'string', enum: ['US', 'EU'], description: 'Filter by US or EU region' },
          min_score: { type: 'number', minimum: 0, maximum: 5, description: 'Minimum overall audit score (0 to 5)' },
          partners_only: { type: 'boolean', description: 'Return only disclosed partner shops' },
          limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
      execute: async function (args, ctx) {
        var data = await loadIndex(ctx && ctx.signal);
        var a = args || {};
        var q = String(a.query || '').toLowerCase().trim();
        var reg = a.region ? String(a.region).toUpperCase() : null;
        var minS = typeof a.min_score === 'number' ? a.min_score : 0;
        var limit = Math.min(50, Math.max(1, Number(a.limit) || 10));
        var list = data.vendors.filter(function (v) {
          if (reg && v.region !== reg) return false;
          if (v.overallScore < minS) return false;
          if (a.partners_only && !v.disclosedPartner) return false;
          if (q && (v.slug + ' ' + v.name + ' ' + (v.originCountry || '') + ' ' + (v.testingLabs || []).join(' ')).toLowerCase().indexOf(q) < 0) return false;
          return true;
        });
        return asText({ totalMatched: list.length, disclaimer: data.disclaimer, vendors: list.slice(0, limit) });
      },
    },
    {
      name: 'compare_compound_prices',
      description: 'Compare recorded single-vial prices and price per mg for a research peptide compound across audited shops.',
      inputSchema: {
        type: 'object',
        properties: {
          compound: { type: 'string', description: 'Compound slug, e.g. bpc-157, tb-500, ghk-cu, retatrutide, tirzepatide' },
          currency: { type: 'string', enum: ['USD', 'EUR'] },
          vial_mg: { type: 'number' },
          in_stock_only: { type: 'boolean', default: false },
          limit: { type: 'integer', minimum: 1, maximum: 50, default: 15 },
        },
        required: ['compound'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
      execute: async function (args, ctx) {
        var data = await loadIndex(ctx && ctx.signal);
        var a = args || {};
        var compound = String(a.compound || '').toLowerCase().trim();
        var cur = a.currency ? String(a.currency).toUpperCase() : null;
        var mg = typeof a.vial_mg === 'number' ? a.vial_mg : null;
        var limit = Math.min(50, Math.max(1, Number(a.limit) || 15));
        var list = data.prices
          .filter(function (p) {
            if (p.compound !== compound) return false;
            if (cur && p.currency !== cur) return false;
            if (mg !== null && p.vialMg !== mg) return false;
            if (a.in_stock_only && p.inStock === false) return false;
            return true;
          })
          .sort(function (x, y) {
            return (x.pricePerMg != null ? x.pricePerMg : 1e9) - (y.pricePerMg != null ? y.pricePerMg : 1e9);
          });
        return asText({ compound: compound, totalMatched: list.length, disclaimer: data.disclaimer, listings: list.slice(0, limit) });
      },
    },
    {
      name: 'lookup_coa',
      description: 'Search opened and lab-portal-verified Certificate of Analysis (COA) lab reports by report ID, lot code, compound, lab or vendor.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Report ID, lot code, lab name, compound or shop substring' },
          vendor_slug: { type: 'string' },
          compound: { type: 'string' },
          verified_only: { type: 'boolean', default: false },
          limit: { type: 'integer', minimum: 1, maximum: 50, default: 15 },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
      execute: async function (args, ctx) {
        var data = await loadIndex(ctx && ctx.signal);
        var a = args || {};
        var q = String(a.query || '').toLowerCase().trim();
        var vs = String(a.vendor_slug || '').toLowerCase().trim();
        var comp = String(a.compound || '').toLowerCase().trim();
        var limit = Math.min(50, Math.max(1, Number(a.limit) || 15));
        var list = data.coas.filter(function (c) {
          if (vs && c.vendorSlug !== vs) return false;
          if (comp && c.compound !== comp) return false;
          if (a.verified_only && !c.portalVerified) return false;
          if (q && ((c.reportId || '') + ' ' + c.vendorName + ' ' + c.vendorSlug + ' ' + c.compound + ' ' + (c.productName || '') + ' ' + (c.lab || '')).toLowerCase().indexOf(q) < 0) return false;
          return true;
        });
        return asText({ totalMatched: list.length, disclaimer: data.disclaimer, reports: list.slice(0, limit) });
      },
    },
    {
      name: 'estimate_order_cost',
      description: 'Estimate net research order subtotal, price per labelled mg, and COA measured-mg-adjusted price per mg across audited shops with verified partner codes.',
      inputSchema: {
        type: 'object',
        properties: {
          compound: { type: 'string', description: 'Compound slug, e.g. bpc-157, tb-500, ghk-cu, retatrutide, tirzepatide' },
          quantity: { type: 'integer', minimum: 1, maximum: 20, default: 1 },
          currency: { type: 'string', enum: ['USD', 'EUR'] },
          vial_mg: { type: 'number' },
          vendor_slug: { type: 'string' },
          in_stock_only: { type: 'boolean', default: true },
          limit: { type: 'integer', minimum: 1, maximum: 25, default: 10 },
        },
        required: ['compound'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
      execute: async function (args, ctx) {
        var data = await loadIndex(ctx && ctx.signal);
        var a = args || {};
        var compound = String(a.compound || '').toLowerCase().trim();
        var qty = Math.min(20, Math.max(1, Math.round(Number(a.quantity) || 1)));
        var cur = a.currency ? String(a.currency).toUpperCase() : null;
        var mg = typeof a.vial_mg === 'number' ? a.vial_mg : null;
        var vs = a.vendor_slug ? String(a.vendor_slug).toLowerCase().trim() : null;
        var inStockOnly = a.in_stock_only !== false;
        var limit = Math.min(25, Math.max(1, Number(a.limit) || 10));
        var vmap = {};
        data.vendors.forEach(function (v) { vmap[v.slug] = v; });
        var list = data.prices
          .filter(function (p) {
            if (p.compound !== compound) return false;
            if (cur && p.currency !== cur) return false;
            if (mg !== null && p.vialMg !== mg) return false;
            if (vs && p.vendorSlug !== vs) return false;
            if (inStockOnly && p.inStock === false) return false;
            return typeof p.effectivePrice === 'number' && p.effectivePrice > 0;
          })
          .map(function (p) {
            var v = vmap[p.vendorSlug];
            var coa = data.coas
              .filter(function (c) {
                return c.vendorSlug === p.vendorSlug && c.compound === p.compound && c.portalVerified && typeof c.measuredMg === 'number' && typeof c.labelMg === 'number' && c.labelMg > 0;
              })
              .sort(function (x, y) { return String(y.testDate || '').localeCompare(String(x.testDate || '')); })[0];
            var gross = Number((p.effectivePrice * qty).toFixed(2));
            var disc = v && v.disclosedPartner && typeof v.readerDiscountPercent === 'number' ? v.readerDiscountPercent : 0;
            var net = Number((gross * (1 - disc / 100)).toFixed(2));
            var netUnit = Number((p.effectivePrice * (1 - disc / 100)).toFixed(2));
            var netPerMg = p.vialMg ? Number((netUnit / p.vialMg).toFixed(4)) : null;
            var fillPct = coa && coa.labelMg ? Number(((coa.measuredMg / coa.labelMg) * 100).toFixed(1)) : null;
            var adjPerMg = netPerMg !== null && fillPct ? Number((netPerMg / (fillPct / 100)).toFixed(4)) : null;
            var row = {
              vendorSlug: p.vendorSlug,
              vendorName: p.vendorName,
              region: p.region,
              vendorScore: p.vendorScore,
              productName: p.productName,
              vialMg: p.vialMg,
              currency: p.currency,
              unitPrice: p.effectivePrice,
              grossSubtotal: gross,
              partnerDiscountPercent: disc,
              estimatedNetSubtotal: net,
              estimatedNetPricePerLabelMg: netPerMg,
              coaFillRatioPct: fillPct,
              measuredAdjustedPricePerMg: adjPerMg,
              coaReportId: coa ? coa.reportId : null,
              freeShippingThreshold: v ? v.freeShippingThreshold || null : null,
              reviewUrl: p.reviewUrl,
            };
            if (v && v.disclosedPartner && v.readerCode) row.partnerCode = v.readerCode;
            if (p.partnerUrl) row.partnerUrl = p.partnerUrl;
            return row;
          })
          .sort(function (x, y) {
            return (x.estimatedNetPricePerLabelMg != null ? x.estimatedNetPricePerLabelMg : 1e9) - (y.estimatedNetPricePerLabelMg != null ? y.estimatedNetPricePerLabelMg : 1e9) || x.grossSubtotal - y.grossSubtotal;
          });
        return asText({ compound: compound, quantity: qty, totalMatched: list.length, disclaimer: data.disclaimer, estimates: list.slice(0, limit) });
      },
    },
    {
      name: 'get_methodology_and_docs',
      description: 'Return PeptideLabIndex 0-to-5 scoring rubric, lab verification rules, open API endpoints, and B2B monthly sponsorship rates.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
      execute: async function (_args, ctx) {
        var data = await loadIndex(ctx && ctx.signal);
        return asText({
          domain: 'www.peptidelabtest.org',
          counts: data.counts,
          scoring_formula: { labVerification: '30%', fillAccuracy: '20%', panelDepth: '20%', entityTransparency: '15%', dispatchReliability: '10%', valuePerMg: '5%' },
          ruo_compliance_policy: 'Strictly Research Use Only (RUO) analytical index. Zero human or veterinary dosing or medical claims.',
          mcp_endpoint: 'https://www.peptidelabtest.org/api/mcp',
          advertise_url: 'https://www.peptidelabtest.org/advertise/',
          b2b_monthly_plans_usd: [
            { name: 'Batch Monitoring', price_usd_monthly: 149 },
            { name: 'Exclusive Featured Partner (Founding Rate)', price_usd_monthly: 299, stripe_checkout_url: 'https://buy.stripe.com/7sY9AU9TW97j25H3X44sE0l?client_reference_id=peptidelabtest' },
            { name: 'Featured Partner + Spotlight Retainer', price_usd_monthly: 499 },
          ],
        });
      },
    },
  ];

  function registerOn(target) {
    if (!target || typeof target.registerTool !== 'function') return;
    tools.forEach(function (tool) {
      try {
        target.registerTool(tool);
      } catch (_) {}
    });
  }

  function init() {
    if (typeof navigator !== 'undefined' && navigator.modelContext) {
      registerOn(navigator.modelContext);
    }
    if (typeof document !== 'undefined' && document.modelContext && document.modelContext !== (typeof navigator !== 'undefined' ? navigator.modelContext : null)) {
      registerOn(document.modelContext);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
