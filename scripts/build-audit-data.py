#!/usr/bin/env python3
"""Merge the sourced re-audit JSON (pep-reaudit/r1-r4.json) into src/data/audit.json.

Every value comes from the audit files; nothing is invented. Run from the repo root:
  python3 scripts/build-audit-data.py ~/.hermes/cache/scratch/pep-reaudit [blends.json]
Local backup of r1-r4: .research-backup/ (gitignored). Blend products (GOAL M3) come from
docs/agent/goal/research/blends.json (read-only research, sources per row) and are attached to
each shop as blendProducts / blendReports with pricePerMg = (salePrice or price) / totalMg.
"""
import json, sys, os, statistics, math
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/.hermes/cache/scratch/pep-reaudit')
WEIGHTS = {'labVerification': .30, 'fillAccuracy': .20, 'panelDepth': .20,
           'entityTransparency': .15, 'dispatchReliability': .10, 'valuePerMg': .05}
PANEL_LABELS = {'hplc': 'HPLC purity', 'lcms': 'LC-MS identity', 'identity': 'Identity',
                'mass': 'Measured mg', 'endotoxin': 'Endotoxin', 'sterility': 'Sterility',
                'heavyMetals': 'Heavy metals'}

AUDIT = Path('src/data/audit.json')
RESEARCH = Path('docs/agent/goal/research')
REFRESH_ONLY = len(sys.argv) == 3 and sys.argv[1] == '--refresh-only'
vendors = json.loads(AUDIT.read_text()) if REFRESH_ONLY else []
if not REFRESH_ONLY:
    for f in ['r1', 'r2', 'r3', 'r4']:
        vendors += json.load(open(os.path.join(SRC, f + '.json')))
# Additional shops, one sourced file per shop (see M4-shops-task.md).
import glob
for f in (() if REFRESH_ONLY else (f for batch in ('r5', 'r6', 'r7') for f in sorted(glob.glob(f'docs/agent/goal/research/{batch}/*.json')))):
    v = json.load(open(f))
    assert v['slug'] not in {x['slug'] for x in vendors}, f'duplicate shop {v["slug"]}'
    assert v.get('sources'), f'no sources: {f}'
    # Keep research excerpts in the source files; the build only needs the cited URLs.
    v.pop('auditEvidence', None)
    vendors.append(v)

def report_key(x):
    return x['lab'].casefold().strip(), (x.get('reportId') or '').strip().lstrip('#').casefold()

def source_url(value):
    u = urlsplit(value)
    return u.scheme == 'https' and u.hostname and not u.username

def apply_refresh(path):
    data = json.loads(path.read_text())
    run_date = data['readAt']
    assert date.fromisoformat(run_date).isoformat() == run_date
    assert path.name == f'refresh-{run_date}.json'
    by_slug = {v['slug']: v for v in vendors}
    seen_shops = set()
    for delta in data['shops']:
        slug = delta['slug']
        assert slug not in seen_shops and delta['readAt'] == run_date
        seen_shops.add(slug)
        v = by_slug[slug]
        for url in delta['sources']:
            assert source_url(url), (slug, url)
        indexes = set()
        for row in delta.get('products', []):
            i = row['index']
            assert type(i) is int and 0 <= i < len(v['products']) and i not in indexes
            indexes.add(i)
            p = v['products'][i]
            assert all(p[k] == row[k] for k in ('url', 'compound', 'vialMg', 'currency')), (slug, row)
            assert row['source'] in delta['sources'] and row['evidence']
            assert set(row['confirmed']) <= {'price', 'salePrice', 'inStock'}, (slug, row)
            if set(row['confirmed']) & {'price', 'salePrice'}:
                assert p.get('priceReadAt', '') <= run_date, (slug, row)
            if 'inStock' in row['confirmed']:
                assert p.get('stockReadAt', '') <= run_date, (slug, row)
            for k, value in row['changes'].items():
                assert k in row['confirmed']
                if k == 'inStock':
                    assert type(value) is bool
                else:
                    assert k == 'salePrice' and value is None or type(value) in (float, int) and math.isfinite(value) and value > 0
                p[k] = value
            if set(row['confirmed']) & {'price', 'salePrice'}:
                p['priceReadAt'] = run_date
            if 'inStock' in row['confirmed']:
                p['stockReadAt'] = run_date
            if set(row['changes']) & {'price', 'salePrice'}:
                assert p['salePrice'] is None or p['price'] is None or p['salePrice'] <= p['price'], (slug, row)
                update_price(p)
        if 'pricesExcludeVat' in delta:
            assert delta['pricesExcludeVat'] is True and len(indexes) == len(v['products'])
            assert all(row['evidence'].get('priceTaxExcluded') for row in delta['products'])
            v['pricesExcludeVat'] = True
        reports = v.get('coaExamples') or []
        existing = {report_key(x): x for x in reports if x.get('reportId')}
        for row in delta.get('coaExamples', []):
            report, evidence = row['report'], row['evidence']
            k = report_key(report)
            assert k[1] and report['url'] in delta['sources'] and evidence['quotes']
            assert not report['verifiable'] or (evidence['vendorMatch'] and evidence['productMatch'] and source_url(evidence['issuerDocumentUrl']))
            assert date.fromisoformat(report['testDate']) <= date.fromisoformat(run_date)
            record = dict(report, reportReadAt=run_date)
            if k in existing:
                assert existing[k] == record, (slug, k)
                continue
            existing[k] = record
            reports.append(record)
        if delta.get('coaExamples'):
            v['coaExamples'] = reports
            v['coaStats'] = coa_stats(reports)
            v['testingLabs'] = list(dict.fromkeys((v.get('testingLabs') or []) + [r['report']['lab'] for r in delta['coaExamples']]))
        # Product observations and report reads have their own dates. Do not bump
        # the full vendor audit date or reinterpret the editorial subscores.

def update_price(p):
    effective = p['salePrice'] if p.get('salePrice') is not None else p.get('price')
    p['pricePerMg'] = round(effective / p['vialMg'], 3) if effective and p.get('vialMg') else None

def overall(s):
    w = {k: v for k, v in WEIGHTS.items() if not (k == 'valuePerMg' and s.get(k, -1) < 0)}
    tot = sum(w.values())
    raw = sum(s[k] * w[k] for k in w) / tot  # 0-10
    return round(raw / 2, 1)                 # 0-5

def coa_stats(coas):
    measured = [c for c in coas if c.get('measuredMg') and c.get('labelMg')]
    purities = [c['purityPercent'] for c in coas if c.get('purityPercent')]
    fills = [round(100 * c['measuredMg'] / c['labelMg'], 1) for c in measured]
    return {
        'opened': len(coas),
        'portalVerified': sum(1 for c in coas if c.get('verifiable')),
        'purityMin': min(purities) if purities else None,
        'purityMax': max(purities) if purities else None,
        'purityMedian': round(statistics.median(purities), 2) if purities else None,
        'fillMinPct': min(fills) if fills else None,
        'fillMaxPct': max(fills) if fills else None,
    }
if REFRESH_ONLY:
    apply_refresh(Path(sys.argv[2]))
    AUDIT.write_text(json.dumps(vendors, indent=1, ensure_ascii=False))
    print(f'Refresh applied from {sys.argv[2]} ({len(vendors)} vendors in audit)')
    sys.exit(0)

for path in sorted(RESEARCH.glob('refresh-????-??-??.json')):
    apply_refresh(path)

out = vendors
for v in out:
    v['overallScore'] = overall(v['subscores'])
    v['coaStats'] = coa_stats(v.get('coaExamples') or [])
    v['panelLabels'] = [PANEL_LABELS[k] for k, on in (v.get('panels') or {}).items() if on and k in PANEL_LABELS]
    for p in v.get('products') or []:
        update_price(p)

BLENDS = sys.argv[2] if len(sys.argv) > 2 else 'docs/agent/goal/research/blends.json'
if os.path.exists(BLENDS):
    bj = json.load(open(BLENDS))
    slugs = {v['slug'] for v in out}
    for p in bj['products'] + bj['reports']:
        assert p['shop'] in slugs, f"unknown shop in blends: {p['shop']}"
        assert p['blend'] in bj['blends'], f"unknown blend: {p['blend']}"
    for p in bj['products']:
        if p.get('composition'):
            assert abs(sum(p['composition'].values()) - p['totalMg']) < 0.01, f"composition != total: {p['shopProductName']}"
            assert set(p['composition']) == set(bj['blends'][p['blend']]['components']), f"components: {p['shopProductName']}"
        price = p['salePrice'] if p.get('salePrice') is not None else p.get('price')
        p['pricePerMg'] = round(price / p['totalMg'], 3) if price and p.get('totalMg') else None
    for v in out:
        v['blendProducts'] = [{k: x for k, x in p.items() if k != 'shop'} for p in bj['products'] if p['shop'] == v['slug']]
        v['blendReports'] = [{k: x for k, x in r.items() if k != 'shop'} for r in bj['reports'] if r['shop'] == v['slug']]

out.sort(key=lambda x: -x['overallScore'])
for i, v in enumerate(out, 1):
    v['rank'] = i
json.dump(out, open('src/data/audit.json', 'w'), indent=1, ensure_ascii=False)
for v in out:
    print(f"{v['rank']:>2} {v['overallScore']:.1f} {v['slug']:<26} coas {v['coaStats']['opened']} portal {v['coaStats']['portalVerified']} prods {len(v.get('products') or [])}")
