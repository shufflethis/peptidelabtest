import fs from 'node:fs';

const DATA = JSON.parse(fs.readFileSync(new URL('./_agent-data.json', import.meta.url), 'utf8'));

export const TOOLS = [
  {
    name: 'search_vendors',
    description:
      'Search and filter audited research-use-only (RUO) peptide vendors in the EU and US by region, name, minimum audit score, or partner status. Scores reflect lab verification, fill accuracy, panel depth, legal transparency, dispatch info and value per mg.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Optional shop name, slug, country or testing lab substring' },
        region: { type: 'string', enum: ['US', 'EU'], description: 'Filter by US or EU region' },
        min_score: { type: 'number', minimum: 0, maximum: 5, description: 'Minimum overall audit score (0 to 5)' },
        partners_only: { type: 'boolean', description: 'If true, return only disclosed partner shops' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10, description: 'Max vendors to return' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'compare_compound_prices',
    description:
      'Compare recorded single-vial prices and price per mg for a research peptide compound across audited shops. EUR and USD are kept separate. Sorted cheapest price-per-mg first.',
    inputSchema: {
      type: 'object',
      properties: {
        compound: {
          type: 'string',
          description: 'Compound slug, e.g. bpc-157, tb-500, ghk-cu, retatrutide, tirzepatide, semaglutide, mots-c, ss-31, nad-plus, epithalon, tesamorelin, ipamorelin, cjc-1295, semax, selank, kpv, pt-141, aod-9604, thymosin-alpha-1, slu-pp-332',
        },
        currency: { type: 'string', enum: ['USD', 'EUR'], description: 'Filter by USD or EUR' },
        vial_mg: { type: 'number', description: 'Optional vial strength in mg (e.g. 5, 10, 50)' },
        in_stock_only: { type: 'boolean', default: false, description: 'If true, exclude out-of-stock listings' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 15, description: 'Max listings to return' },
      },
      required: ['compound'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'lookup_coa',
    description:
      'Search opened and lab-portal-verified Certificate of Analysis (COA) lab reports by report ID, lot code, compound, testing lab, or vendor slug.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Report ID, lot code, lab name, compound or shop name substring' },
        vendor_slug: { type: 'string', description: 'Optional vendor slug (e.g. bluum-peptides, molequa, arctic-lab-supply)' },
        compound: { type: 'string', description: 'Optional compound slug (e.g. bpc-157, ghk-cu)' },
        verified_only: { type: 'boolean', default: false, description: 'If true, return only lab-portal-verified COAs' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 15, description: 'Max COA rows to return' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'get_vendor_audit',
    description:
      'Return the complete desk-audit dossier for a specific vendor slug, including subscores, COA statistics, testing labs, legal entity, strengths, weaknesses, and disclosed partner offer if any.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Vendor slug, e.g. arctic-lab-supply, certa-peptides, bluum-peptides, molequa, biolongevity-labs' },
      },
      required: ['slug'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'estimate_order_cost',
    description:
      'Estimate net research order subtotal, price per labelled mg, and COA measured-mg-adjusted price per mg for a peptide compound across audited shops, applying verified partner discount codes (e.g. LABINDEX, VENDORS) and surfacing free-shipping thresholds. Strictly Research Use Only (RUO).',
    inputSchema: {
      type: 'object',
      properties: {
        compound: { type: 'string', description: 'Compound slug, e.g. bpc-157, tb-500, ghk-cu, retatrutide, tirzepatide' },
        quantity: { type: 'integer', minimum: 1, maximum: 20, default: 1, description: 'Number of vials to estimate' },
        currency: { type: 'string', enum: ['USD', 'EUR'], description: 'Filter by USD or EUR' },
        vial_mg: { type: 'number', description: 'Optional vial strength in mg' },
        vendor_slug: { type: 'string', description: 'Optional vendor slug filter' },
        in_stock_only: { type: 'boolean', default: true, description: 'Exclude out-of-stock listings (default true)' },
        limit: { type: 'integer', minimum: 1, maximum: 25, default: 10, description: 'Max estimates to return' },
      },
      required: ['compound'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'get_methodology_and_docs',
    description:
      'Return the complete PeptideLabIndex 0-to-5 audit scoring rubric, lab-portal COA verification criteria, RUO compliance boundaries, open API/feed endpoints, and current B2B monthly sponsorship rates directly via MCP. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

export function runTool(name, args = {}) {
  if (name === 'search_vendors') {
    const q = (args.query || '').toLowerCase().trim();
    const region = args.region ? String(args.region).toUpperCase() : null;
    const minScore = typeof args.min_score === 'number' ? args.min_score : 0;
    const partnersOnly = Boolean(args.partners_only);
    const limit = Math.min(50, Math.max(1, Number(args.limit) || 10));

    let list = DATA.vendors.filter((v) => {
      if (region && v.region !== region) return false;
      if (v.overallScore < minScore) return false;
      if (partnersOnly && !v.disclosedPartner) return false;
      if (q) {
        const hay = `${v.slug} ${v.name} ${v.originCountry || ''} ${v.testingLabs.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return {
      totalMatched: list.length,
      disclaimer: DATA.disclaimer,
      vendors: list.slice(0, limit).map((v) => ({
        slug: v.slug,
        name: v.name,
        region: v.region,
        overallScore: v.overallScore,
        coaOpened: v.coaStats?.opened ?? 0,
        coaPortalVerified: v.coaStats?.portalVerified ?? 0,
        testingLabs: v.testingLabs,
        reviewUrl: v.reviewUrl,
        disclosedPartner: v.disclosedPartner,
        ...(v.partnerUrl ? { partnerUrl: v.partnerUrl } : {}),
        ...(v.readerCode ? { readerCode: v.readerCode, readerDiscountPercent: v.readerDiscountPercent ?? null } : {}),
        ...(v.readerCodeOnReviewPage ? { readerCodeOnReviewPage: v.readerCodeOnReviewPage } : {}),
      })),
    };
  }

  if (name === 'compare_compound_prices') {
    const compound = String(args.compound || '').toLowerCase().trim();
    if (!compound) throw new Error('Missing required parameter: compound');
    const currency = args.currency ? String(args.currency).toUpperCase() : null;
    const vialMg = typeof args.vial_mg === 'number' ? args.vial_mg : null;
    const inStockOnly = Boolean(args.in_stock_only);
    const limit = Math.min(50, Math.max(1, Number(args.limit) || 15));

    const list = DATA.prices
      .filter((p) => {
        if (p.compound !== compound) return false;
        if (currency && p.currency !== currency) return false;
        if (vialMg != null && p.vialMg !== vialMg) return false;
        if (inStockOnly && p.inStock === false) return false;
        return true;
      })
      .sort((a, b) => (a.pricePerMg ?? 1e9) - (b.pricePerMg ?? 1e9));

    return {
      compound,
      currency: currency || 'USD+EUR (kept separate per row)',
      totalMatched: list.length,
      pricePageUrl: `https://www.peptidelabtest.org/prices/${compound}/`,
      disclaimer: DATA.disclaimer,
      listings: list.slice(0, limit),
    };
  }

  if (name === 'lookup_coa') {
    const q = (args.query || '').toLowerCase().trim();
    const vendorSlug = (args.vendor_slug || '').toLowerCase().trim();
    const compound = (args.compound || '').toLowerCase().trim();
    const verifiedOnly = Boolean(args.verified_only);
    const limit = Math.min(50, Math.max(1, Number(args.limit) || 15));

    const list = DATA.coas.filter((c) => {
      if (vendorSlug && c.vendorSlug !== vendorSlug) return false;
      if (compound && c.compound !== compound) return false;
      if (verifiedOnly && !c.portalVerified) return false;
      if (q) {
        const hay = `${c.reportId || ''} ${c.vendorName} ${c.vendorSlug} ${c.compound} ${c.productName || ''} ${c.lab || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return {
      totalMatched: list.length,
      coaCheckerUrl: 'https://www.peptidelabtest.org/coa-checker/',
      disclaimer: DATA.disclaimer,
      reports: list.slice(0, limit),
    };
  }

  if (name === 'get_vendor_audit') {
    const slug = String(args.slug || '').toLowerCase().trim();
    const v = DATA.vendors.find((x) => x.slug === slug);
    if (!v) return { found: false, slug, hint: 'Call search_vendors to list valid vendor slugs.' };
    const vendorCoas = DATA.coas.filter((c) => c.vendorSlug === slug).slice(0, 12);
    const vendorPrices = DATA.prices.filter((p) => p.vendorSlug === slug).slice(0, 20);
    return { found: true, disclaimer: DATA.disclaimer, vendor: v, coas: vendorCoas, prices: vendorPrices };
  }

  if (name === 'estimate_order_cost') {
    const compound = String(args.compound || '').toLowerCase().trim();
    if (!compound) throw new Error('Missing required parameter: compound');
    const qty = Math.min(20, Math.max(1, Math.round(Number(args.quantity) || 1)));
    const currency = args.currency ? String(args.currency).toUpperCase() : null;
    const vialMg = typeof args.vial_mg === 'number' ? args.vial_mg : null;
    const vendorSlug = args.vendor_slug ? String(args.vendor_slug).toLowerCase().trim() : null;
    const inStockOnly = args.in_stock_only !== false;
    const limit = Math.min(25, Math.max(1, Number(args.limit) || 10));

    const vendorMap = new Map(DATA.vendors.map((v) => [v.slug, v]));
    const estimates = DATA.prices
      .filter((p) => {
        if (p.compound !== compound) return false;
        if (currency && p.currency !== currency) return false;
        if (vialMg != null && p.vialMg !== vialMg) return false;
        if (vendorSlug && p.vendorSlug !== vendorSlug) return false;
        if (inStockOnly && p.inStock === false) return false;
        if (typeof p.effectivePrice !== 'number' || p.effectivePrice <= 0) return false;
        return true;
      })
      .map((p) => {
        const v = vendorMap.get(p.vendorSlug);
        const coa = DATA.coas
          .filter(
            (c) =>
              c.vendorSlug === p.vendorSlug &&
              c.compound === p.compound &&
              c.portalVerified &&
              typeof c.measuredMg === 'number' &&
              typeof c.labelMg === 'number' &&
              c.labelMg > 0,
          )
          .sort((a, b) => String(b.testDate || '').localeCompare(String(a.testDate || '')))[0];

        const grossSubtotal = Number((p.effectivePrice * qty).toFixed(2));
        const discountPct =
          v?.disclosedPartner && typeof v.readerDiscountPercent === 'number' ? v.readerDiscountPercent : 0;
        const netSubtotal = Number((grossSubtotal * (1 - discountPct / 100)).toFixed(2));
        const netUnitPrice = Number((p.effectivePrice * (1 - discountPct / 100)).toFixed(2));
        const netPricePerLabelMg = p.vialMg ? Number((netUnitPrice / p.vialMg).toFixed(4)) : null;
        const coaFillRatioPct = coa && coa.labelMg ? Number(((coa.measuredMg / coa.labelMg) * 100).toFixed(1)) : null;
        const measuredAdjustedPricePerMg =
          netPricePerLabelMg != null && coaFillRatioPct
            ? Number((netPricePerLabelMg / (coaFillRatioPct / 100)).toFixed(4))
            : null;

        return {
          vendorSlug: p.vendorSlug,
          vendorName: p.vendorName,
          region: p.region,
          vendorScore: p.vendorScore,
          productName: p.productName,
          vialMg: p.vialMg,
          currency: p.currency,
          unitPrice: p.effectivePrice,
          grossSubtotal,
          ...(v?.disclosedPartner && v.readerCode ? { partnerCode: v.readerCode } : {}),
          partnerDiscountPercent: discountPct,
          estimatedNetSubtotal: netSubtotal,
          estimatedNetPricePerLabelMg: netPricePerLabelMg,
          coaFillRatioPct,
          measuredAdjustedPricePerMg,
          coaReportId: coa ? coa.reportId : null,
          freeShippingThreshold: v?.freeShippingThreshold || null,
          reviewUrl: p.reviewUrl,
          ...(p.partnerUrl ? { partnerUrl: p.partnerUrl } : {}),
        };
      })
      .sort(
        (a, b) =>
          (a.estimatedNetPricePerLabelMg ?? 1e9) - (b.estimatedNetPricePerLabelMg ?? 1e9) ||
          a.grossSubtotal - b.grossSubtotal,
      );

    return {
      compound,
      quantity: qty,
      currency: currency || 'USD+EUR (kept separate per row)',
      totalMatched: estimates.length,
      disclaimer: DATA.disclaimer,
      estimates: estimates.slice(0, limit),
    };
  }

  if (name === 'get_methodology_and_docs') {
    return {
      domain: 'www.peptidelabtest.org',
      disclaimer: DATA.disclaimer,
      counts: DATA.counts,
      scoring_formula: {
        labVerification: '30%',
        fillAccuracy: '20%',
        panelDepth: '20%',
        entityTransparency: '15%',
        dispatchReliability: '10%',
        valuePerMg: '5%',
      },
      verified_labs: [
        'Janoshik Analytical',
        'Freedom Diagnostics Testing',
        'ILS Laboratories',
        'Accumark Labs',
        'Vanguard Laboratory',
        'Optiq Labs',
      ],
      ruo_compliance_policy:
        'Strictly Research Use Only (RUO) analytical index. Zero human or veterinary dosing, reconstitution instructions, or medical/health claims.',
      endpoints: {
        mcp: 'https://www.peptidelabtest.org/api/mcp',
        openapi: 'https://www.peptidelabtest.org/openapi.json',
        server_card: 'https://www.peptidelabtest.org/.well-known/mcp.json',
        agent_index: 'https://www.peptidelabtest.org/data/agent-index.json',
        llms_txt: 'https://www.peptidelabtest.org/llms.txt',
        coa_rss: 'https://www.peptidelabtest.org/coa-updates.xml',
        methodology: 'https://www.peptidelabtest.org/methodology/',
      },
      b2b_sponsorship_pricing: {
        entity: 'Final Master LLC',
        contact: 'partners@peptidelabtest.org',
        advertise_url: 'https://www.peptidelabtest.org/advertise/',
        editorial_wall:
          'Sponsorships, batch monitoring plans, and affiliate commissions never modify audit scores (0-5), lab verification counts, fill accuracy, or documented weaknesses.',
        plans: [
          {
            name: 'Batch Monitoring',
            price_usd_monthly: 149,
            billing: 'monthly, cancel any month end',
            notes: '48h priority onboarding, monthly COA & price-per-mg re-checks, live Verified SVG badge',
          },
          {
            name: 'Exclusive Featured Partner (Founding Rate)',
            price_usd_monthly: 299,
            standard_price_usd_monthly: 350,
            billing: 'monthly, 12m rate lock, cancel any month end',
            stripe_checkout_url: 'https://buy.stripe.com/7sY9AU9TW97j25H3X44sE0l?client_reference_id=peptidelabtest',
            notes: '1 exclusive Sponsored partner per category & market + Batch Monitoring + homepage block + monthly reporting',
          },
          {
            name: 'Featured Partner + Spotlight Retainer',
            price_usd_monthly: 499,
            billing: 'monthly, cancel any month end',
            notes: 'Everything in Featured Partner plus multi-language (EN/DE/ES/IT/FR) Sponsored Lab Spotlight',
          },
        ],
      },
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method === 'GET') {
    return res.status(200).json({
      name: 'peptidelabindex',
      title: 'PeptideLabIndex Read-Only MCP Server',
      version: '1.1.0',
      protocolVersion: '2025-03-26',
      transport: 'streamable-http',
      endpoint: 'https://www.peptidelabtest.org/api/mcp',
      openapi: 'https://www.peptidelabtest.org/openapi.json',
      serverCard: 'https://www.peptidelabtest.org/.well-known/mcp.json',
      counts: DATA.counts,
      tools: TOOLS,
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } });
  }

  const { id = null, method, params = {} } = body;

  if (method === 'notifications/initialized') {
    return res.status(202).end();
  }
  if (method === 'ping') {
    return res.status(200).json({ jsonrpc: '2.0', id, result: {} });
  }
  if (method === 'initialize') {
    return res.status(200).json({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'peptidelabindex', version: '1.1.0' },
        instructions: DATA.disclaimer,
      },
    });
  }
  if (method === 'tools/list') {
    return res.status(200).json({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (method === 'tools/call') {
    try {
      const result = runTool(params?.name, params?.arguments || {});
      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          structuredContent: result,
        },
      });
    } catch (err) {
      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: String(err?.message || err) }],
        },
      });
    }
  }

  return res.status(200).json({
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  });
}
