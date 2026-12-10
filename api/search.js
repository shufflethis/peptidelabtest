import { runTool } from './mcp.js';

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const q = req.query || {};
  const type = String(q.type || 'vendors').toLowerCase();
  try {
    if (type === 'prices') {
      const compound = String(q.compound || 'bpc-157');
      return res.status(200).json(
        runTool('compare_compound_prices', {
          compound,
          ...(q.currency ? { currency: String(q.currency).toUpperCase() } : {}),
          ...(q.vial_mg ? { vial_mg: Number(q.vial_mg) } : {}),
          in_stock_only: q.in_stock_only === 'true',
          limit: q.limit ? Number(q.limit) : 15,
        }),
      );
    }
    if (type === 'coas') {
      return res.status(200).json(
        runTool('lookup_coa', {
          ...(q.q ? { query: String(q.q) } : {}),
          ...(q.vendor_slug ? { vendor_slug: String(q.vendor_slug) } : {}),
          ...(q.compound ? { compound: String(q.compound) } : {}),
          verified_only: q.verified_only === 'true',
          limit: q.limit ? Number(q.limit) : 15,
        }),
      );
    }
    if (type === 'vendor') {
      return res.status(200).json(runTool('get_vendor_audit', { slug: String(q.slug || '') }));
    }
    return res.status(200).json(
      runTool('search_vendors', {
        ...(q.q ? { query: String(q.q) } : {}),
        ...(q.region ? { region: String(q.region).toUpperCase() } : {}),
        ...(q.min_score ? { min_score: Number(q.min_score) } : {}),
        partners_only: q.partners_only === 'true',
        limit: q.limit ? Number(q.limit) : 15,
      }),
    );
  } catch (err) {
    return res.status(400).json({ error: String(err?.message || err) });
  }
}
