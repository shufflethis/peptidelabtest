import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const live = process.argv.includes('--live');
const origin = 'https://www.peptidelabtest.org';
async function page(route) {
  if (!live) return readFile(`dist${route}index.html`, 'utf8');
  const r = await fetch(origin + route, { signal: AbortSignal.timeout(12000) });
  assert.equal(r.status, 200, route);
  assert.equal(r.url, origin + route, 'Expected the canonical URL');
  return r.text();
}

const findings = [];
for (const language of ['en', 'de', 'es', 'fr', 'it']) {
  const base = language === 'en' ? '/' : `/${language}/`;
  const route = `${base}coa-checker/`;
  const [home, html] = await Promise.all([page(base), page(route)]);
  const hero = home.match(/<section\b[^>]*class="hero-bg[^>]*>[\s\S]*?<\/section>/)?.[0];
  if (!hero?.includes(`href="${route}"`)) findings.push(`${language}: homepage hero does not link to the localized checker`);
  const scope = html.match(/<section\b[^>]*id="match-meaning"[^>]*>[\s\S]*?<\/section>/)?.[0];
  if (!scope?.includes('<dt') || (scope.match(/<dt\b/g) || []).length !== 3 || !scope.includes('href="#labs"')) findings.push(`${language}: checker lacks three result explanations and a next step`);
  assert.ok(html.includes('id="coa-form"') && html.includes('id="coa-data"'), `${language}: checker form and data must be present`);
  // Production responses are untrusted. Check the markup, never execute its scripts in Node.
  if (live) continue;
  const s = JSON.parse(html.match(/<script[^>]*id="coa-data"[^>]*>([\s\S]*?)<\/script>/)[1]).s;
  const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((code) => code.includes("getElementById('coa-form')"));
  assert.ok(script, route);

  const fixture = { s: 'example', id: 'EXAMPLE-1234', u: 'https://example.org/report', rv: '/example/', n: 'Example', cn: 'Example' };
  const out = {};
  let submit;
  const controls = {
    'coa-data': { textContent: JSON.stringify({ d: [{ ...fixture, v: true }, { ...fixture, v: false }], s }) },
    'coa-out': out,
    'coa-form': { addEventListener: (type, fn) => { assert.equal(type, 'submit'); submit = fn; } },
    'coa-shop': { value: '' },
    'coa-id': { value: '1234' },
  };
  vm.runInNewContext(script, { document: { getElementById: (id) => controls[id] } });
  submit({ preventDefault() {} });
  const rendered = out.innerHTML;
  const heading = rendered.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)?.[1];
  if (heading !== `${s.found}: 2`) findings.push(`${language}: partial mixed search lacks a neutral count heading`);
  const rows = [...rendered.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  assert.equal(rows.length, 2, `${language}: mixed result count`);
  assert.ok(rows[0].includes(s.okPortal) && !rows[0].includes(s.okShop), `${language}: confirmed report row`);
  assert.ok(rows[1].includes(s.okShop) && !rows[1].includes(s.okPortal), `${language}: unconfirmed report row`);
  controls['coa-id'].value = 'UNKNOWN';
  submit({ preventDefault() {} });
  assert.ok(out.innerHTML.includes('href="#labs"'), `${language}: missing results lack recovery link`);
}
if (findings.length) throw new Error(findings.join('\n'));
console.log(live ? 'Verified live homepage entrances and checker markup in 5 languages (scripts not executed).' : 'Verified localized homepage entrances, checker result scope and mixed/no-match behavior in 5 languages.');
