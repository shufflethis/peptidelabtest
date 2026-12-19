#!/usr/bin/env python3
"""Merge R9 Helion Research audit, blends, and i18n into src/data/audit.json & src/i18n/data/*.json."""
import json
import re
import statistics
from collections import Counter
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
R9 = ROOT / 'docs/agent/goal/research/r9'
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

# 1. Load & validate R9 audit + i18n
audit_src = json.loads((R9 / 'helion-research.json').read_text(encoding='utf-8'))
slug = audit_src['slug']
assert slug == 'helion-research'
raw_flat = dict(flatten(audit_src, f'audit.{slug}'))
i18n_group = json.loads((R9 / 'i18n/helion-research.json').read_text(encoding='utf-8'))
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
        'blend': 'wolverine',
        'shopProductName': 'Wolverine (BPC-157, TB-500) 10mg',
        'totalMg': 10,
        'composition': {'bpc-157': 5, 'tb-500': 5},
        'price': 49.99,
        'salePrice': None,
        'currency': 'USD',
        'inStock': True,
        'url': 'https://helionresearchusa.com/product.html?sku=bb10',
        'readAt': '2026-12-19',
    },
    {
        'shop': slug,
        'blend': 'cjc-ipamorelin',
        'shopProductName': 'CJC-1295 + Ipamorelin 10mg',
        'totalMg': 10,
        'composition': {'cjc-1295': 5, 'ipamorelin': 5},
        'price': 44.99,
        'salePrice': None,
        'currency': 'USD',
        'inStock': True,
        'url': 'https://helionresearchusa.com/product.html?sku=cp10',
        'readAt': '2026-12-19',
    },
]
new_blend_reports = [
    {
        'shop': slug,
        'blend': 'cjc-ipamorelin',
        'lab': 'ILS Laboratories',
        'lot': '335XA',
        'reportId': 'COA-2026-955706',
        'testDate': '2026-07-02',
        'purityPercent': 99.85,
        'labelMg': 10,
        'measured': 10.51,
        'url': 'https://portal.ils-lab.com/verify/obS70tv3DBNsy9wN',
        'verifiable': True,
        'readAt': '2026-12-19',
    },
    {
        'shop': slug,
        'blend': 'wolverine',
        'lab': 'ILS Laboratories',
        'lot': 'BB03',
        'reportId': 'COA-2026-955704',
        'testDate': '2026-06-10',
        'purityPercent': 99.89,
        'labelMg': 20,
        'measured': 21.14,
        'url': 'https://portal.ils-lab.com/verify/ANzR1yLUEjbfwhX6',
        'verifiable': True,
        'readAt': '2026-12-19',
        'note': 'listed on the 5mg/5mg (10mg) product page, while ILS COA-2026-955704 (lot BB03) is for 10/10mg (21.14 mg measured)',
    },
    {
        'shop': slug,
        'blend': 'glow',
        'lab': 'ILS Laboratories',
        'lot': 'GL03',
        'reportId': 'COA-2026-955711',
        'testDate': '2026-06-10',
        'purityPercent': 99.88,
        'labelMg': 70,
        'measured': 74.02,
        'url': 'https://portal.ils-lab.com/verify/oJmiwqczzOBbYKnD',
        'verifiable': True,
        'readAt': '2026-12-19',
        'note': 'published on coa.html; GLOW 70mg not currently listed in live 11-item products.json catalog',
    },
]
blends['products'].extend(new_blend_products)
blends['reports'].extend(new_blend_reports)
BLENDS_PATH.write_text(json.dumps(blends, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

# 3. Merge helion-research into src/data/audit.json preserving all existing shops & Dec 17 refresh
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

hr = [v for v in vendors if v['slug'] == slug][0]
print(f"MERGED {slug}: rank={hr['rank']}/{len(vendors)} score={hr['overallScore']} prods={len(hr['products'])} coas={hr['coaStats']['opened']} blendProds={len(hr['blendProducts'])} blendCoas={len(hr['blendReports'])}")
