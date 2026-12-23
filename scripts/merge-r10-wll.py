#!/usr/bin/env python3
"""Merge R10 White Label Labs audit, blends, and i18n into src/data/audit.json & src/i18n/data/*.json."""
import json
import re
import statistics
from collections import Counter
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
R10 = ROOT / 'docs/agent/goal/research/r10'
AUDIT_PATH = ROOT / 'src/data/audit.json'
BLENDS_PATH = ROOT / 'docs/agent/goal/research/blends.json'
I18N_DEST = ROOT / 'src/i18n/data'
LANGS = ('de', 'es', 'fr', 'it')

WEIGHTS = {
    'labVerification': 0.30,
    'fillAccuracy': 0.20,
    'panelDepth': 0.20,
    'entityTransparency': 0.15,
    'dispatchReliability': 0.10,
    'valuePerMg': 0.05,
}
PANEL_LABELS = {
    'hplc': 'HPLC purity',
    'lcms': 'LC-MS identity',
    'identity': 'Identity',
    'mass': 'Measured mg',
    'endotoxin': 'Endotoxin',
    'sterility': 'Sterility',
    'heavyMetals': 'Heavy metals',
}


def numbers(s: str):
    return Counter(Decimal(m.replace(',', '.')) for m in re.findall(r'\d+(?:[.,]\d+)?', s))


def flatten(d, prefix=''):
    for k, v in (d.items() if isinstance(d, dict) else enumerate(d)):
        key = f'{prefix}.{k}' if prefix else str(k)
        if isinstance(v, (list, dict)):
            yield from flatten(v, key)
        elif isinstance(v, str):
            yield key, v


def overall(s):
    w = {k: v for k, v in WEIGHTS.items() if not (k == 'valuePerMg' and s.get(k, -1) < 0)}
    tot = sum(w.values())
    raw = sum(s[k] * w[k] for k in w) / tot
    return round(raw / 2, 1)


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


# 1. Load & validate R10 audit + i18n
audit_src = json.loads((R10 / 'white-label-labs.json').read_text(encoding='utf-8'))
slug = audit_src['slug']
assert slug == 'white-label-labs'
raw_flat = dict(flatten(audit_src, f'audit.{slug}'))
i18n_group = json.loads((R10 / 'i18n/white-label-labs.json').read_text(encoding='utf-8'))
assert set(i18n_group) == set(LANGS)
required = {
    k for k, v in raw_flat.items()
    if k.split('.')[2] in {'verdict', 'summary', 'legalEntity', 'coaAccess', 'shipsTo', 'dispatchInfo', 'freeShippingThreshold', 'strengths', 'weaknesses', 'subscore_reasons'}
    and not k.startswith(f'audit.{slug}.shipsTo.')
    and v not in {'US-only', 'not published'}
}
for lang in LANGS:
    entries = i18n_group[lang]
    assert entries.keys() == i18n_group['de'].keys(), (lang, 'inconsistent keys')
    assert required <= entries.keys() <= raw_flat.keys(), (lang, 'missing', required - entries.keys(), 'extra', entries.keys() - raw_flat.keys())
    for k, v in entries.items():
        assert v.strip(), (lang, k, 'empty')
        assert numbers(raw_flat[k]) == numbers(v), (lang, k, 'num mismatch', numbers(raw_flat[k]), numbers(v))

# 2. Update blends.json idempotently
blends = json.loads(BLENDS_PATH.read_text(encoding='utf-8'))
blends['products'] = [p for p in blends['products'] if p['shop'] != slug]
blends['reports'] = [r for r in blends['reports'] if r['shop'] != slug]

new_blend_products = [
    {
        'shop': slug,
        'blend': 'cjc-ipamorelin',
        'shopProductName': 'CJC-1295 (No DAC) 5mg + Ipamorelin 5mg',
        'totalMg': 10,
        'composition': {'cjc-1295': 5, 'ipamorelin': 5},
        'price': 105,
        'salePrice': None,
        'currency': 'USD',
        'inStock': None,
        'url': 'https://getwll.com/products/cjc-1295-5mg-ipamorelin-5mg/',
        'readAt': '2026-12-23',
    },
]
new_blend_reports = [
    {
        'shop': slug,
        'blend': 'cjc-ipamorelin',
        'lab': 'Freedom Diagnostics Testing',
        'lot': 'WLL-CJCI10-01',
        'reportId': '2609010318 (Search Code Whit2609010318)',
        'testDate': '2026-09-03',
        'purityPercent': 99.71,
        'labelMg': 10,
        'measured': 10.83,
        'url': 'https://coas.freedomdiagnosticstesting.com/Whit2609010318.pdf',
        'verifiable': True,
        'readAt': '2026-12-23',
        'note': 'Freedom Diagnostics reports 5.12 mg Ipamorelin and 5.71 mg CJC-1295 (10.83 mg combined)',
    },
]
blends['products'].extend(new_blend_products)
blends['reports'].extend(new_blend_reports)
BLENDS_PATH.write_text(json.dumps(blends, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

# 3. Merge white-label-labs into src/data/audit.json preserving all existing shops & refreshes
entry = dict(audit_src)
entry.pop('auditEvidence', None)
entry['overallScore'] = overall(entry['subscores'])
entry['coaStats'] = coa_stats(entry.get('coaExamples') or [])
entry['panelLabels'] = [PANEL_LABELS[k] for k, on in (entry.get('panels') or {}).items() if on and k in PANEL_LABELS]
for p in entry.get('products') or []:
    eff = p['salePrice'] if p.get('salePrice') is not None else p.get('price')
    p['pricePerMg'] = round(eff / p['vialMg'], 3) if eff and p.get('vialMg') else None

bp = []
for p in new_blend_products:
    row = {k: v for k, v in p.items() if k != 'shop'}
    eff = row['salePrice'] if row.get('salePrice') is not None else row.get('price')
    row['pricePerMg'] = round(eff / row['totalMg'], 3) if eff and row.get('totalMg') else None
    bp.append(row)
entry['blendProducts'] = bp
entry['blendReports'] = [{k: v for k, v in r.items() if k != 'shop'} for r in new_blend_reports]

vendors = json.loads(AUDIT_PATH.read_text(encoding='utf-8'))
vendors = [v for v in vendors if v['slug'] != slug]
vendors.append(entry)
vendors.sort(key=lambda x: -x['overallScore'])
for i, v in enumerate(vendors, 1):
    v['rank'] = i
AUDIT_PATH.write_text(json.dumps(vendors, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

# 4. Merge i18n into src/i18n/data/{de,es,fr,it}.json
for lang in LANGS:
    p = I18N_DEST / f'{lang}.json'
    data = json.loads(p.read_text(encoding='utf-8'))
    data.update(i18n_group[lang])
    p.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

wll = [v for v in vendors if v['slug'] == slug][0]
print(
    f"MERGED {slug}: rank={wll['rank']}/{len(vendors)} score={wll['overallScore']} "
    f"prods={len(wll['products'])} coas={wll['coaStats']['opened']}/{wll['coaStats']['portalVerified']} "
    f"fill={wll['coaStats']['fillMinPct']}-{wll['coaStats']['fillMaxPct']}% "
    f"blendProds={len(wll['blendProducts'])} blendCoas={len(wll['blendReports'])}"
)
