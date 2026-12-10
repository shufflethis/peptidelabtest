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
