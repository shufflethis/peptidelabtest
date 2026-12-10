#!/usr/bin/env node
/**
 * Build compact, draft-free, strictly RUO agent index JSON for:
 *  - public/data/agent-index.json (client WebMCP + public REST read-only dataset)
 *  - api/_agent-data.json         (bundled into Vercel Serverless Functions /api/mcp & /api/search)
 *
 * Excludes draft vendors (licensed-peptides) and includes partner links/codes ONLY where approved.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = 'https://www.peptidelabtest.org';
const DRAFTS = new Set(['licensed-peptides']);

const audit = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/audit.json'), 'utf8'));
const affSrc = fs.readFileSync(path.join(ROOT, 'src/data/affiliates.ts'), 'utf8');

// Parse AFFILIATE_CONFIG entries from src/data/affiliates.ts without needing TS compilation
const affMap = {};
const entryRe = /'([a-z0-9-]+)'\s*:\s*\{([\s\S]*?)\n  \},/g;
let m;
while ((m = entryRe.exec(affSrc)) !== null) {
  const slug = m[1];
  const block = m[2];
  const boolVal = (k) => {
    const r = new RegExp(`\\b${k}\\s*:\\s*(true|false)`).exec(block);
    return r ? r[1] === 'true' : false;
  };
  const strVal = (k) => {
    const r = new RegExp(`\\b${k}\\s*:\\s*'([^']*)'`).exec(block);
    return r ? r[1] : null;
  };
  const numVal = (k) => {
    const r = new RegExp(`\\b${k}\\s*:\\s*(\\d+(?:\\.\\d+)?)`).exec(block);
    return r ? Number(r[1]) : null;
  };
  affMap[slug] = {
    isApproved: boolVal('isApproved'),
    affiliateUrl: strVal('affiliateUrl'),
    promoCode: strVal('promoCode'),
    discountPercent: numVal('discountPercent'),
    discountNote: strVal('discountNote'),
    codeOnlyOnVendorPage: boolVal('codeOnlyOnVendorPage'),
  };
}

const vendors = [];
const prices = [];
const coas = [];

for (const v of audit) {
  if (DRAFTS.has(v.slug)) continue;
  const aff = affMap[v.slug];
  const isPartner = Boolean(aff && aff.isApproved && aff.affiliateUrl);
  const reviewUrl = `${SITE_URL}/vendors/${v.slug}/`;
  const partnerInfo = isPartner
    ? {
        disclosedPartner: true,
        partnerUrl: aff.affiliateUrl,
        ...(aff.promoCode && !aff.codeOnlyOnVendorPage
          ? {
              readerCode: aff.promoCode,
              ...(aff.discountPercent != null ? { readerDiscountPercent: aff.discountPercent } : {}),
            }
          : aff.promoCode
            ? { readerCodeOnReviewPage: reviewUrl }
            : {}),
      }
    : { disclosedPartner: false };

  vendors.push({
    slug: v.slug,
    name: v.name,
    region: v.region,
    originCountry: v.originCountry || null,
    overallScore: v.overallScore,
    subscores: v.subscores,
    testingLabs: v.testingLabs || [],
    coaStats: v.coaStats,
    panelLabels: v.panelLabels || [],
    legalEntity: v.legalEntity || 'not published',
    freeShippingThreshold: v.freeShippingThreshold || 'not published',
    paymentMethods: v.paymentMethods || [],
    verdict: v.verdict,
    strengths: v.strengths || [],
    weaknesses: v.weaknesses || [],
    reviewedAt: v.readAt || '2026-11-20',
    reviewUrl,
    ...partnerInfo,
  });

  for (const p of v.products || []) {
    if (p.price == null && p.salePrice == null) continue;
    const effective = p.salePrice ?? p.price;
    prices.push({
      vendorSlug: v.slug,
      vendorName: v.name,
      region: v.region,
      vendorScore: v.overallScore,
      disclosedPartner: isPartner,
      compound: p.compound,
      productName: p.shopProductName,
      vialMg: p.vialMg ?? null,
      price: p.price ?? null,
      salePrice: p.salePrice ?? null,
      effectivePrice: effective,
      currency: p.currency || (v.region === 'EU' ? 'EUR' : 'USD'),
      pricePerMg: p.pricePerMg ?? null,
      inStock: p.inStock ?? null,
      priceReadAt: p.priceReadAt || v.readAt || '2026-11-20',
      reviewUrl,
      ...(isPartner ? { partnerUrl: aff.affiliateUrl } : {}),
    });
  }

  for (const c of v.coaExamples || []) {
    coas.push({
      vendorSlug: v.slug,
      vendorName: v.name,
      compound: c.compound,
      productName: c.shopProductName,
      labelMg: c.labelMg ?? null,
      measuredMg: c.measuredMg ?? null,
      fillPercent: c.labelMg && c.measuredMg ? Math.round((1000 * c.measuredMg) / c.labelMg) / 10 : null,
      purityPercent: c.purityPercent ?? null,
      lab: c.lab || null,
      reportId: c.reportId || null,
      testDate: c.testDate || null,
      portalVerified: Boolean(c.verifiable),
      reportReadAt: c.reportReadAt || v.readAt || '2026-11-20',
      reviewUrl: `${reviewUrl}#lab-reports`,
    });
  }
}

vendors.sort((a, b) => b.overallScore - a.overallScore || a.name.localeCompare(b.name));

const payload = {
  name: 'PeptideLabIndex Agent Data Index',
  site: SITE_URL,
  disclaimer: 'Research use only (RUO). Independent desk audit of public COAs and listed single-vial prices. Affiliate links are disclosed; commission never changes scores.',
  generatedAt: new Date().toISOString().slice(0, 10),
  counts: {
    vendors: vendors.length,
    partners: vendors.filter((v) => v.disclosedPartner).length,
    prices: prices.length,
    coas: coas.length,
    portalVerifiedCoas: coas.filter((c) => c.portalVerified).length,
  },
  vendors,
  prices,
  coas,
};

const json = JSON.stringify(payload);
fs.mkdirSync(path.join(ROOT, 'public/data'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'api'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public/data/agent-index.json'), json, 'utf8');
fs.writeFileSync(path.join(ROOT, 'api/_agent-data.json'), json, 'utf8');
console.log(`agent-index built: ${payload.counts.vendors} vendors, ${payload.counts.partners} partners, ${payload.counts.prices} prices, ${payload.counts.coas} COAs (${Math.round(json.length / 1024)} KB)`);
