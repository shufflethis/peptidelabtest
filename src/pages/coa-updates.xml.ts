import type { APIRoute } from 'astro';
import { ALL_REPORTS, COA_REVIEW_COVERAGE } from '../lib/coa';
import { SITE_NAME, SITE_URL, compoundShort } from '../lib/site';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const toRfc2822 = (iso: string | null | undefined) => {
  const safe = iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : COA_REVIEW_COVERAGE.latest;
  return new Date(`${safe}T08:00:00Z`).toUTCString();
};

/** Static RSS 2.0 feed of opened & portal-verified COA reports (no external non-partner links, RUO-only facts). */
export const GET: APIRoute = () => {
  const sorted = [...ALL_REPORTS].sort((a, b) => {
    const aRead = a.report.reportReadAt ?? a.vendor.reviewedAt;
    const bRead = b.report.reportReadAt ?? b.vendor.reviewedAt;
    if (bRead !== aRead) return bRead.localeCompare(aRead);
    const aDate = a.report.testDate ?? '';
    const bDate = b.report.testDate ?? '';
    return bDate.localeCompare(aDate) || a.vendor.name.localeCompare(b.vendor.name);
  });

  const items = sorted.slice(0, 60).map(({ vendor, report }) => {
    const comp = compoundShort(report.compound);
    const labelStr = report.labelMg != null ? `${report.labelMg} mg` : 'n/a';
    const measStr = report.measuredMg != null ? `${report.measuredMg} mg` : 'n/a';
    const purStr =
      report.purityPercent != null
        ? `${report.purityPercent}%`
        : report.purityLowerBoundPercent != null && report.purityComparator
          ? `${report.purityComparator}${report.purityLowerBoundPercent}%`
          : 'n/a';
    const status = report.verifiable ? 'Confirmed on lab portal' : 'Shop copy only (unconfirmed on lab portal)';
    const readDate = report.reportReadAt ?? vendor.reviewedAt;
    const link = `${SITE_URL}/vendors/${vendor.slug}/#lab-reports`;
    const guid = `coa:${vendor.slug}:${report.reportId ?? `${comp}-${report.testDate ?? readDate}`}`;
    const title = `${vendor.name} — ${comp} (${labelStr}): ${status}`;
    const desc = `Lab: ${report.lab} | Test date: ${report.testDate ?? 'n/a'} | Measured: ${measStr} | Purity: ${purStr} | Report ID: ${report.reportId ?? 'n/a'} | Checked: ${readDate}. RUO audit data only.`;
    return `    <item>
      <title>${esc(title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="false">${esc(guid)}</guid>
      <pubDate>${toRfc2822(readDate)}</pubDate>
      <description>${esc(desc)}</description>
    </item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE_NAME)} — COA Report Updates</title>
    <link>${SITE_URL}/coa-checker/</link>
    <atom:link href="${SITE_URL}/coa-updates.xml" rel="self" type="application/rss+xml" />
    <description>Latest opened and lab-portal-confirmed research peptide COAs recorded by ${esc(SITE_NAME)}. Research Use Only audit records.</description>
    <language>en</language>
    <lastBuildDate>${toRfc2822(COA_REVIEW_COVERAGE.latest)}</lastBuildDate>
${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
