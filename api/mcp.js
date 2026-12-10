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
      version: '1.0.0',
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
        serverInfo: { name: 'peptidelabindex', version: '1.0.0' },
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
