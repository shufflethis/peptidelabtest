#!/usr/bin/env python3
"""Merge R11 EverVial audit, blends, and 5-language i18n into src/data/audit.json & src/i18n/data/*.json."""
import json
import re
import statistics
from collections import Counter
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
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


slug = 'evervial'
read_at = '2026-12-26'

# Products directly from https://evervial.com/prices.csv (2026-12-26, pre-launch: orders open Jan 31, 2027)
products = [
    {'compound': 'bpc-157', 'shopProductName': 'BPC-157 5mg', 'vialMg': 5, 'price': 29.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/bpc-157', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'bpc-157', 'shopProductName': 'BPC-157 10mg', 'vialMg': 10, 'price': 39.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/bpc-157', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'tb-500', 'shopProductName': 'TB-500 (Thymosin beta-4) 5mg', 'vialMg': 5, 'price': 32.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/tb-500', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'tb-500', 'shopProductName': 'TB-500 (Thymosin beta-4) 10mg', 'vialMg': 10, 'price': 49.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/tb-500', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'ghk-cu', 'shopProductName': 'GHK-Cu 50mg', 'vialMg': 50, 'price': 29.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/ghk-cu', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'ghk-cu', 'shopProductName': 'GHK-Cu 100mg', 'vialMg': 100, 'price': 39.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/ghk-cu', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'cjc-1295', 'shopProductName': 'CJC-1295 without DAC 5mg', 'vialMg': 5, 'price': 37.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/cjc-1295-no-dac', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'cjc-1295', 'shopProductName': 'CJC-1295 without DAC 10mg', 'vialMg': 10, 'price': 49.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/cjc-1295-no-dac', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'ipamorelin', 'shopProductName': 'Ipamorelin 5mg', 'vialMg': 5, 'price': 27.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/ipamorelin', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'ipamorelin', 'shopProductName': 'Ipamorelin 10mg', 'vialMg': 10, 'price': 35.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/ipamorelin', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'mots-c', 'shopProductName': 'MOTS-c 10mg', 'vialMg': 10, 'price': 39.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/mots-c', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'mots-c', 'shopProductName': 'MOTS-c 40mg', 'vialMg': 40, 'price': 95.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/mots-c', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'nad-plus', 'shopProductName': 'NAD+ 500mg', 'vialMg': 500, 'price': 59.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/nad-plus', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'nad-plus', 'shopProductName': 'NAD+ 1000mg', 'vialMg': 1000, 'price': 82.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/nad-plus', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'selank', 'shopProductName': 'Selank 5mg', 'vialMg': 5, 'price': 25.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/selank', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'selank', 'shopProductName': 'Selank 10mg', 'vialMg': 10, 'price': 35.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/selank', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'kpv', 'shopProductName': 'KPV 10mg', 'vialMg': 10, 'price': 35.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/kpv', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'epithalon', 'shopProductName': 'Epithalon 10mg', 'vialMg': 10, 'price': 27.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/epithalon', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'epithalon', 'shopProductName': 'Epithalon 50mg', 'vialMg': 50, 'price': 79.0, 'currency': 'USD', 'salePrice': None, 'url': 'https://evervial.com/compounds/epithalon', 'inStock': False, 'priceReadAt': read_at, 'stockReadAt': read_at},
]

# Manufacturer-ordered Janoshik COAs published in https://evervial.com/reports.csv (verifiable=False because
# automated verification on janoshik.com/verify/ returned HTTP 403 and reports are manufacturer-ordered, not shop-lot COAs).
coa_examples = [
    {
        'compound': 'bpc-157',
        'shopProductName': 'BPC-157 10mg (2-vial avg 10.43 mg, 99.88% purity; maker-ordered)',
        'labelMg': 10,
        'measuredMg': 10.43,
        'purityPercent': 99.88,
        'lab': 'Janoshik Analytical',
        'reportId': '#125064 / key 2T3SWW4HHHW8',
        'testDate': '2026-03-19',
        'url': 'https://evervial.com/coa/janoshik-coa-bpc-157-10mg.jpg',
        'verifiable': False,
        'reportReadAt': read_at,
    },
    {
        'compound': 'ghk-cu',
        'shopProductName': 'GHK-Cu 100mg (maker-ordered)',
        'labelMg': 100,
        'measuredMg': 98.51,
        'purityPercent': 99.95,
        'lab': 'Janoshik Analytical',
        'reportId': '#196354 / key QF59U1HR7M9Z',
        'testDate': '2026-06-26',
        'url': 'https://evervial.com/coa/janoshik-coa-ghk-cu-100mg.jpg',
        'verifiable': False,
        'reportReadAt': read_at,
    },
    {
        'compound': 'nad-plus',
        'shopProductName': 'NAD+ 500mg (2-vial avg 607.76 mg; purity not stated; maker-ordered)',
        'labelMg': 500,
        'measuredMg': 607.76,
        'purityPercent': None,
        'lab': 'Janoshik Analytical',
        'reportId': '#125076 / key PVH75NYZC5PU',
        'testDate': '2026-03-19',
        'url': 'https://evervial.com/coa/janoshik-coa-nad-plus-500mg.jpg',
        'verifiable': False,
        'reportReadAt': read_at,
    },
    {
        'compound': 'cjc-1295',
        'shopProductName': 'CJC-1295 with DAC 5mg (maker-ordered)',
        'labelMg': 5,
        'measuredMg': 4.88,
        'purityPercent': 99.725,
        'lab': 'Janoshik Analytical',
        'reportId': '#260380 / key NUZG7IXKNFCC',
        'testDate': '2026-12-17',
        'url': 'https://evervial.com/compounds/cjc-1295-dac#reports',
        'verifiable': False,
        'reportReadAt': read_at,
    },
    {
        'compound': 'mots-c',
        'shopProductName': 'MOTS-c 10mg (2-vial avg 10.74 mg, 99.03% purity; maker-ordered)',
        'labelMg': 10,
        'measuredMg': 10.74,
        'purityPercent': 99.03,
        'lab': 'Janoshik Analytical',
        'reportId': '#171544 / key WWDCG4IWMQ7V',
        'testDate': '2026-06-08',
        'url': 'https://evervial.com/compounds/mots-c#reports',
        'verifiable': False,
        'reportReadAt': read_at,
    },
    {
        'compound': 'mots-c',
        'shopProductName': 'MOTS-c 40mg (2-vial avg 42.01 mg, 99.18% purity; maker-ordered)',
        'labelMg': 40,
        'measuredMg': 42.01,
        'purityPercent': 99.18,
        'lab': 'Janoshik Analytical',
        'reportId': '#171545 / key JJ17CSBWI4E8',
        'testDate': '2026-06-08',
        'url': 'https://evervial.com/compounds/mots-c#reports',
        'verifiable': False,
        'reportReadAt': read_at,
    },
    {
        'compound': 'selank',
        'shopProductName': 'Selank 10mg (2-vial avg 11.40 mg, 99.61% purity; maker-ordered)',
        'labelMg': 10,
        'measuredMg': 11.4,
        'purityPercent': 99.61,
        'lab': 'Janoshik Analytical',
        'reportId': '#125071 / key PQHN6U119YGZ',
        'testDate': '2026-03-19',
        'url': 'https://evervial.com/compounds/selank#reports',
        'verifiable': False,
        'reportReadAt': read_at,
    },
    {
        'compound': 'kpv',
        'shopProductName': 'KPV 10mg (maker-ordered)',
        'labelMg': 10,
        'measuredMg': 11.92,
        'purityPercent': 99.924,
        'lab': 'Janoshik Analytical',
        'reportId': '#66347 / key 288YQN7DITXH',
        'testDate': '2025-05-28',
        'url': 'https://evervial.com/compounds/kpv#reports',
        'verifiable': False,
        'reportReadAt': read_at,
    },
    {
        'compound': 'tb-500',
        'shopProductName': 'TB-500 (Thymosin beta-4) 5mg (maker-ordered)',
        'labelMg': 5,
        'measuredMg': 5.97,
        'purityPercent': 99.109,
        'lab': 'Janoshik Analytical',
        'reportId': '#62995 / key EWFA7JJSQXBP',
        'testDate': '2025-04-24',
        'url': 'https://evervial.com/compounds/tb-500#reports',
        'verifiable': False,
        'reportReadAt': read_at,
    },
]

audit_src = {
    'slug': slug,
    'name': 'EverVial',
    'shopUrl': 'https://evervial.com/',
    'region': 'US',
    'originCountry': 'US',
    'shipsTo': ['US'],
    'legalEntity': 'not published',
    'testingLabs': ['Janoshik Analytical'],
    'coaAccess': 'Public CSV and /reports index listing 17 manufacturer-ordered Janoshik task numbers and keys across 15 of 27 compounds, plus 3 report images on-site. EverVial states it does not run its own batch tests and shipped vials may come from another batch; keys were not portal-verified during this automated pass.',
    'coaExamples': coa_examples,
    'panels': {
        'hplc': True,
        'lcms': False,
        'mass': True,
        'endotoxin': False,
        'sterility': False,
        'heavyMetals': False,
    },
    'paymentMethods': ['not published'],
    'freeShippingThreshold': '$150 (US flat shipping $9.95 below $150)',
    'dispatchInfo': 'Pre-launch US-only store opening January 31, 2027. US delivery is $9.95 flat and free from $150 of vials; dispatch cutoff and payment methods are not yet published.',
    'products': products,
    'subscores': {
        'labVerification': 5,
        'fillAccuracy': 7,
        'panelDepth': 4,
        'entityTransparency': 2,
        'dispatchReliability': 5,
        'valuePerMg': 9,
    },
    'subscore_reasons': {
        'labVerification': 'Publishes 17 Janoshik task/key pairs in reports.csv plus 3 on-site report images, but all reports are ordered by the manufacturer rather than EverVial, shipped vials may be from another batch, and keys were not portal-verified in this pass.',
        'fillAccuracy': 'Published manufacturer Janoshik results across 9 indexed single-compound COAs span 97.6%-121.6% of label (e.g. CJC-1295 DAC 5mg 4.88 mg, GHK-Cu 100mg 98.51 mg, NAD+ 500mg 607.76 mg); buyer-side lot testing is not performed.',
        'panelDepth': 'Covers measured mg content (all 17 reports) and HPLC purity (12 of 17 reports) only. No endotoxin, sterility, or heavy-metals testing is published.',
        'entityTransparency': 'No registered legal company name, physical address, or phone line is published on-site (email contact only), although EverVial openly discloses this and keeps strictly RUO copy.',
        'dispatchReliability': 'States US-only shipping at $9.95 flat (free from $150 of vials) with orders opening January 31, 2027; checkout payment methods and shipping cutoff are not yet live.',
        'valuePerMg': 'Very competitive published US pricing per mg (e.g. GHK-Cu 100mg $39 / $0.39/mg, BPC-157 10mg $39 / $3.90/mg, NAD+ 1000mg $82 / $0.082/mg) before the 15% LABINDEX partner discount.',
    },
    'strengths': [
        'Unusually candid documentation: publishes machine-readable prices.csv and reports.csv (17 Janoshik task/key pairs) and explicitly discloses that reports are manufacturer-ordered rather than shop-run batch tests',
        'Low published US $/mg prices across 27 catalog compounds (e.g. GHK-Cu 100mg $39, BPC-157 10mg $39, Epithalon 10mg $27) plus 15% off with code LABINDEX',
        'Strict research-use-only positioning with CAS numbers, sequences, and zero health or dosing claims',
    ],
    'weaknesses': [
        'Does not run its own batch tests; all 17 Janoshik COAs are in the manufacturer name and shipped vials may come from a different batch',
        'No endotoxin, sterility, or heavy-metals testing published on any report',
        'No legal company entity name or physical business address published on-site, and store is pre-launch until January 31, 2027',
    ],
    'verdict': 'EverVial is a pre-launch US research shop opening January 31, 2027 with aggressive $/mg pricing and rare candor: it publishes 17 Janoshik keys in CSV form while openly warning buyers that all COAs come from the manufacturer, may not match the shipped batch, and omit endotoxin, sterility, and heavy-metals screens.',
    'summary': 'Pre-launch US-only research supplier opening January 31, 2027 with 27 catalog compounds, $9.95 US shipping (free over $150), and public CSV datasets for prices and 17 manufacturer-ordered Janoshik reports. No legal entity is listed on-site.',
    'notes': 'Audited 2026-12-26 following direct submission from admin@evervial.com. EverVial confirmed orders open January 31, 2027, US shipping is $9.95 (free from $150 of vials), and that it does not run its own batch tests. Automated requests to janoshik.com/verify/ returned HTTP 403, so report keys are recorded with verifiable=false until checked interactively. Affiliate link https://evervial.com/LABINDEX verified HTTP 302 setting a 90-day cookie and automatic 15% discount.',
    'sources': [
        'https://evervial.com/',
        'https://evervial.com/prices.csv',
        'https://evervial.com/reports',
        'https://evervial.com/reports.csv',
        'https://evervial.com/about',
        'https://evervial.com/quality',
        'https://evervial.com/terms',
        'https://evervial.com/coa/janoshik-coa-bpc-157-10mg.jpg',
        'https://evervial.com/coa/janoshik-coa-ghk-cu-100mg.jpg',
        'https://evervial.com/coa/janoshik-coa-nad-plus-500mg.jpg',
    ],
    'readAt': read_at,
}

# Blends directly from prices.csv + reports.csv
new_blend_products = [
    {
        'shop': slug,
        'blend': 'wolverine',
        'shopProductName': 'BPC-157 and TB-500 blend 10mg (5mg + 5mg)',
        'totalMg': 10,
        'composition': {'bpc-157': 5, 'tb-500': 5},
        'price': 52.0,
        'salePrice': None,
        'currency': 'USD',
        'inStock': False,
        'url': 'https://evervial.com/compounds/bpc-157-tb-500',
        'readAt': read_at,
    },
    {
        'shop': slug,
        'blend': 'wolverine',
        'shopProductName': 'BPC-157 and TB-500 blend 20mg (10mg + 10mg)',
        'totalMg': 20,
        'composition': {'bpc-157': 10, 'tb-500': 10},
        'price': 72.0,
        'salePrice': None,
        'currency': 'USD',
        'inStock': False,
        'url': 'https://evervial.com/compounds/bpc-157-tb-500',
        'readAt': read_at,
    },
    {
        'shop': slug,
        'blend': 'cjc-ipamorelin',
        'shopProductName': 'CJC-1295 and Ipamorelin blend 10mg (5mg + 5mg)',
        'totalMg': 10,
        'composition': {'cjc-1295': 5, 'ipamorelin': 5},
        'price': 55.0,
        'salePrice': None,
        'currency': 'USD',
        'inStock': False,
        'url': 'https://evervial.com/compounds/cjc-1295-ipamorelin',
        'readAt': read_at,
    },
    {
        'shop': slug,
        'blend': 'glow',
        'shopProductName': 'GLOW blend 70mg',
        'totalMg': 70,
        'composition': {'ghk-cu': 50, 'bpc-157': 10, 'tb-500': 10},
        'price': 72.0,
        'salePrice': None,
        'currency': 'USD',
        'inStock': False,
        'url': 'https://evervial.com/compounds/glow',
        'readAt': read_at,
    },
    {
        'shop': slug,
        'blend': 'klow',
        'shopProductName': 'KLOW blend 80mg',
        'totalMg': 80,
        'composition': {'ghk-cu': 50, 'bpc-157': 10, 'tb-500': 10, 'kpv': 10},
        'price': 87.0,
        'salePrice': None,
        'currency': 'USD',
        'inStock': False,
        'url': 'https://evervial.com/compounds/klow',
        'readAt': read_at,
    },
]

new_blend_reports = [
    {
        'shop': slug,
        'blend': 'wolverine',
        'lab': 'Janoshik Analytical',
        'lot': 'maker-ordered',
        'reportId': '#260415 / key 2SZRX41HSYGC',
        'testDate': '2026-12-18',
        'purityPercent': None,
        'labelMg': 20,
        'measured': 23.01,
        'url': 'https://evervial.com/compounds/bpc-157-tb-500#reports',
        'verifiable': False,
        'readAt': read_at,
        'note': 'Manufacturer-ordered Janoshik report lists BPC-157 12.16 mg + TB-500 (TB4) 10.85 mg (23.01 mg combined).',
    },
    {
        'shop': slug,
        'blend': 'cjc-ipamorelin',
        'lab': 'Janoshik Analytical',
        'lot': 'maker-ordered',
        'reportId': '#260432 / key 6LBB9LMC4W1C',
        'testDate': '2026-12-17',
        'purityPercent': None,
        'labelMg': 10,
        'measured': 10.67,
        'url': 'https://evervial.com/compounds/cjc-1295-ipamorelin#reports',
        'verifiable': False,
        'readAt': read_at,
        'note': 'Manufacturer-ordered Janoshik report lists Ipamorelin 5.41 mg + CJC-1295 without DAC 5.26 mg (10.67 mg combined).',
    },
    {
        'shop': slug,
        'blend': 'glow',
        'lab': 'Janoshik Analytical',
        'lot': 'maker-ordered',
        'reportId': '#224347 / key VCJ5NI4VRD3S',
        'testDate': '2026-08-25',
        'purityPercent': None,
        'labelMg': 70,
        'measured': 66.42,
        'url': 'https://evervial.com/compounds/glow#reports',
        'verifiable': False,
        'readAt': read_at,
        'note': 'Manufacturer-ordered Janoshik report lists GHK-Cu 47.84 mg + BPC-157 9.46 mg + TB-500 (TB4) 9.12 mg (66.42 mg combined).',
    },
]

# 4-language translations with exact numeric parity against audit_src
i18n_group = {
    'de': {
        'audit.evervial.coaAccess': 'Oeffentliche CSV-Dateien und /reports-Uebersicht mit 17 herstellerseitigen Janoshik-Berichtsnummern und Keys fuer 15 von 27 Substanzen plus 3 Berichtsbildern. EverVial weist offen darauf hin, keine eigenen Chargentests durchzufuehren und dass gelieferte Vials aus einer anderen Charge stammen koennen; die Keys wurden in diesem Durchlauf nicht im Laborportal geprueft.',
        'audit.evervial.freeShippingThreshold': '$150 (US-Versandpauschale $9.95 unter $150)',
        'audit.evervial.dispatchInfo': 'Pre-Launch-US-Shop mit Bestellstart am 31. Januar 2027. US-Versand kostet pauschal $9.95 und ist ab $150 Vial-Wert kostenlos; Annahmeschluss und Zahlungsarten sind noch nicht veroeffentlicht.',
        'audit.evervial.subscore_reasons.labVerification': 'Veroeffentlicht 17 Janoshik-Key-Paare in reports.csv plus 3 Berichtsbilder, aber alle Berichte wurden vom Hersteller statt von EverVial beauftragt, gelieferte Vials koennen aus einer anderen Charge stammen und die Keys wurden in diesem Durchlauf nicht im Laborportal geprueft.',
        'audit.evervial.subscore_reasons.fillAccuracy': 'Die veroeffentlichten Hersteller-Janoshik-Werte ueber 9 indexierte Einzel-COAs reichen von 97.6% bis 121.6% der Etikettmenge (z. B. CJC-1295 DAC 5mg 4.88 mg, GHK-Cu 100mg 98.51 mg, NAD+ 500mg 607.76 mg); eigene Chargentests finden nicht statt.',
        'audit.evervial.subscore_reasons.panelDepth': 'Deckt nur gemessene mg-Menge (alle 17 Berichte) und HPLC-Reinheit (12 von 17 Berichten) ab. Keine Endotoxin-, Sterilitaets- oder Schwermetallpruefungen veroeffentlicht.',
        'audit.evervial.subscore_reasons.entityTransparency': 'Kein eingetragener Firmenname, keine Geschaeftsadresse und keine Telefonnummer auf der Website (nur E-Mail-Kontakt); EverVial legt diese Einschraenkung jedoch offen und bleibt strikt bei RUO.',
        'audit.evervial.subscore_reasons.dispatchReliability': 'Nennt reinen US-Versand fuer $9.95 pauschal (frei ab $150 Vial-Wert) mit Bestellstart am 31. Januar 2027; Zahlungsarten und Versand-Cutoff sind noch nicht live.',
        'audit.evervial.subscore_reasons.valuePerMg': 'Sehr niedrige veroeffentlichte US-Preise pro mg (z. B. GHK-Cu 100mg $39 / $0.39/mg, BPC-157 10mg $39 / $3.90/mg, NAD+ 1000mg $82 / $0.082/mg) noch vor 15% Partner-Rabatt mit Code LABINDEX.',
        'audit.evervial.strengths.0': 'Ungewoehnlich offene Dokumentation: stellt maschinenlesbare prices.csv und reports.csv (17 Janoshik-Key-Paare) bereit und benennt klar, dass alle Berichte vom Hersteller stammen',
        'audit.evervial.strengths.1': 'Niedrige veroeffentlichte US-$/mg-Preise ueber 27 Substanzen (z. B. GHK-Cu 100mg $39, BPC-157 10mg $39, Epithalon 10mg $27) plus 15% Rabatt mit Code LABINDEX',
        'audit.evervial.strengths.2': 'Strikte Research-Use-Only-Positionierung mit CAS-Nummern, Sequenzen und ohne Gesundheits- oder Dosierungsversprechen',
        'audit.evervial.weaknesses.0': 'Fuehrt keine eigenen Chargentests durch; alle 17 Janoshik-COAs laufen auf den Hersteller und gelieferte Vials koennen aus einer anderen Charge stammen',
        'audit.evervial.weaknesses.1': 'Keine Endotoxin-, Sterilitaets- oder Schwermetallpruefungen auf den Berichten veroeffentlicht',
        'audit.evervial.weaknesses.2': 'Kein Firmenname und keine Geschaeftsadresse auf der Website angegeben, zudem Pre-Launch bis zum 31. Januar 2027',
        'audit.evervial.verdict': 'EverVial ist ein Pre-Launch-US-Shop mit Start am 31. Januar 2027, sehr scharfen $/mg-Preisen und seltener Offenheit: Der Shop teilt 17 Janoshik-Keys per CSV, warnt Kaeufer aber offen, dass alle COAs vom Hersteller stammen, nicht zwingend zur gelieferten Charge gehoeren und keine Endotoxin-, Sterilitaets- oder Schwermetalltests enthalten.',
        'audit.evervial.summary': 'Pre-Launch-US-Anbieter mit Bestellstart am 31. Januar 2027, 27 Substanzen, $9.95 US-Versand (frei ab $150) sowie oeffentlichen CSV-Listen fuer Preise und 17 Hersteller-Janoshik-Berichte. Keine juristische Person auf der Website genannt.',
    },
    'es': {
        'audit.evervial.coaAccess': 'CSV publico e indice /reports con 17 numeros y claves de Janoshik encargados por el fabricante para 15 de 27 compuestos, mas 3 imagenes de informes. EverVial indica abiertamente que no realiza pruebas propias de lote y que los viales enviados pueden pertenecer a otro lote; las claves no se verificaron en el portal en esta pasada.',
        'audit.evervial.freeShippingThreshold': '$150 (envio plano en EE. UU. $9.95 por debajo de $150)',
        'audit.evervial.dispatchInfo': 'Tienda en prelanzamiento solo para EE. UU. con apertura el 31 de enero de 2027. Envio en EE. UU. de $9.95 (gratis desde $150 en viales); hora limite y metodos de pago aun no publicados.',
        'audit.evervial.subscore_reasons.labVerification': 'Publica 17 pares de claves Janoshik en reports.csv mas 3 imagenes de informes, pero todos fueron encargados por el fabricante y no por EverVial, los viales enviados pueden ser de otro lote y las claves no se verificaron en el portal en esta pasada.',
        'audit.evervial.subscore_reasons.fillAccuracy': 'Los resultados publicados del fabricante en 9 COA individuales cubren entre 97.6% y 121.6% de la etiqueta (p. ej. CJC-1295 DAC 5mg 4.88 mg, GHK-Cu 100mg 98.51 mg, NAD+ 500mg 607.76 mg); no se hacen pruebas propias por lote.',
        'audit.evervial.subscore_reasons.panelDepth': 'Cubre unicamente mg medidos (los 17 informes) y pureza HPLC (12 de 17 informes). No se publican pruebas de endotoxinas, esterilidad ni metales pesados.',
        'audit.evervial.subscore_reasons.entityTransparency': 'No publica razon social, direccion fisica ni telefono en la web (solo contacto por correo), aunque EverVial lo admite abiertamente y mantiene un enfoque estricto RUO.',
        'audit.evervial.subscore_reasons.dispatchReliability': 'Indica envio solo en EE. UU. por $9.95 (gratis desde $150 en viales) con pedidos desde el 31 de enero de 2027; metodos de pago y hora de corte aun no estan activos.',
        'audit.evervial.subscore_reasons.valuePerMg': 'Precios por mg muy competitivos en EE. UU. (p. ej. GHK-Cu 100mg $39 / $0.39/mg, BPC-157 10mg $39 / $3.90/mg, NAD+ 1000mg $82 / $0.082/mg) antes del 15% con el codigo LABINDEX.',
        'audit.evervial.strengths.0': 'Documentacion muy transparente: publica prices.csv y reports.csv (17 pares de claves Janoshik) y aclara que los informes provienen del fabricante',
        'audit.evervial.strengths.1': 'Precios $/mg bajos en EE. UU. en 27 compuestos (p. ej. GHK-Cu 100mg $39, BPC-157 10mg $39, Epithalon 10mg $27) mas 15% de descuento con LABINDEX',
        'audit.evervial.strengths.2': 'Enfoque estricto de uso exclusivo para investigacion con numeros CAS, secuencias y sin afirmaciones medicas',
        'audit.evervial.weaknesses.0': 'No realiza pruebas de lote propias; los 17 COA de Janoshik estan a nombre del fabricante y el vial enviado puede ser de otro lote',
        'audit.evervial.weaknesses.1': 'Sin pruebas de endotoxinas, esterilidad ni metales pesados en ningun informe',
        'audit.evervial.weaknesses.2': 'Sin razon social ni direccion comercial publicada y en prelanzamiento hasta el 31 de enero de 2027',
        'audit.evervial.verdict': 'EverVial es una tienda estadounidense en prelanzamiento que abre el 31 de enero de 2027 con precios $/mg agresivos y gran franqueza: publica 17 claves Janoshik en CSV pero advierte abiertamente que todos los COA son del fabricante, pueden no corresponder al lote enviado y omiten endotoxinas, esterilidad y metales pesados.',
        'audit.evervial.summary': 'Proveedor estadounidense en prelanzamiento con apertura el 31 de enero de 2027, 27 compuestos, envio en EE. UU. de $9.95 (gratis desde $150) y CSV publicos con precios y 17 informes Janoshik del fabricante. Sin entidad legal publicada.',
    },
    'fr': {
        'audit.evervial.coaAccess': 'CSV public et index /reports listant 17 numeros et cles Janoshik commandes par le fabricant pour 15 des 27 composes, plus 3 images de rapports. EverVial indique ouvertement ne pas realiser ses propres tests de lot et que le flacon expedie peut provenir d un autre lot ; les cles n ont pas ete verifiees sur le portail lors de ce passage.',
        'audit.evervial.freeShippingThreshold': '$150 (livraison US forfaitaire $9.95 sous $150)',
        'audit.evervial.dispatchInfo': 'Boutique US en pre-lancement ouvrant le 31 janvier 2027. Livraison US a $9.95 (gratuite des $150 de flacons) ; heure limite et moyens de paiement non encore publies.',
        'audit.evervial.subscore_reasons.labVerification': 'Publie 17 paires de cles Janoshik dans reports.csv plus 3 images de rapports, mais tous sont commandes par le fabricant et non par EverVial, le flacon expedie peut venir d un autre lot et les cles n ont pas ete verifiees sur le portail.',
        'audit.evervial.subscore_reasons.fillAccuracy': 'Les resultats Janoshik du fabricant sur 9 COA simples s etendent de 97.6% a 121.6% de l etiquette (ex. CJC-1295 DAC 5mg 4.88 mg, GHK-Cu 100mg 98.51 mg, NAD+ 500mg 607.76 mg) ; aucun test propre par lot n est mene.',
        'audit.evervial.subscore_reasons.panelDepth': 'Couvre uniquement la masse mesuree en mg (les 17 rapports) et la purete HPLC (12 sur 17). Aucun test d endotoxines, de sterilite ou de metaux lourds n est publie.',
        'audit.evervial.subscore_reasons.entityTransparency': 'Aucune raison sociale, adresse physique ni ligne telephonique publiee sur le site (contact email uniquement), bien qu EverVial le reconnaisse clairement et reste strictement RUO.',
        'audit.evervial.subscore_reasons.dispatchReliability': 'Annonce une livraison US uniquement a $9.95 (gratuite des $150 de flacons) avec ouverture le 31 janvier 2027 ; moyens de paiement et heure limite non encore actifs.',
        'audit.evervial.subscore_reasons.valuePerMg': 'Tarifs US par mg tres competitifs (ex. GHK-Cu 100mg $39 / $0.39/mg, BPC-157 10mg $39 / $3.90/mg, NAD+ 1000mg $82 / $0.082/mg) avant la remise partenaire de 15% avec LABINDEX.',
        'audit.evervial.strengths.0': 'Transparence rare : publie prices.csv et reports.csv (17 cles Janoshik) et precise que tous les rapports proviennent du fabricant',
        'audit.evervial.strengths.1': 'Prix $/mg bas aux US sur 27 composes (ex. GHK-Cu 100mg $39, BPC-157 10mg $39, Epithalon 10mg $27) plus 15% avec le code LABINDEX',
        'audit.evervial.strengths.2': 'Positionnement strictement reserve a la recherche avec numeros CAS, sequences et sans allegations medicales',
        'audit.evervial.weaknesses.0': 'Ne realise pas ses propres tests de lot ; les 17 COA Janoshik sont au nom du fabricant et le flacon livre peut venir d un autre lot',
        'audit.evervial.weaknesses.1': 'Aucun test d endotoxines, de sterilite ou de metaux lourds publie',
        'audit.evervial.weaknesses.2': 'Aucune entite legale ni adresse physique publiee et boutique en pre-lancement jusqu au 31 janvier 2027',
        'audit.evervial.verdict': 'EverVial est une boutique US en pre-lancement ouvrant le 31 janvier 2027 avec des prix $/mg tres bas et une franchise rare : elle publie 17 cles Janoshik en CSV tout en prevenant que les COA proviennent du fabricant, peuvent differer du lot expedie et omettent endotoxines, sterilite et metaux lourds.',
        'audit.evervial.summary': 'Fournisseur US en pre-lancement ouvrant le 31 janvier 2027 avec 27 composes, livraison US a $9.95 (gratuite des $150) et CSV publics pour les prix et 17 rapports Janoshik du fabricant. Aucune entite juridique publiee.',
    },
    'it': {
        'audit.evervial.coaAccess': 'CSV pubblico e indice /reports con 17 numeri e chiavi Janoshik ordinati dal produttore per 15 di 27 composti, piu 3 immagini di certificati. EverVial dichiara apertamente di non eseguire test di lotto propri e che le fiale spedite possono appartenere a un altro lotto; le chiavi non sono state verificate sul portale in questo passaggio.',
        'audit.evervial.freeShippingThreshold': '$150 (spedizione USA fissa $9.95 sotto $150)',
        'audit.evervial.dispatchInfo': 'Negozio USA in pre-lancio con apertura il 31 gennaio 2027. Spedizione USA a $9.95 (gratuita da $150 di fiale); orario limite e metodi di pagamento non ancora pubblicati.',
        'audit.evervial.subscore_reasons.labVerification': 'Pubblica 17 coppie di chiavi Janoshik in reports.csv piu 3 immagini, ma tutti i report sono ordinati dal produttore anziche da EverVial, le fiale spedite possono essere di un altro lotto e le chiavi non sono state verificate sul portale.',
        'audit.evervial.subscore_reasons.fillAccuracy': 'I risultati Janoshik del produttore su 9 COA singoli variano dal 97.6% al 121.6% dell etichetta (es. CJC-1295 DAC 5mg 4.88 mg, GHK-Cu 100mg 98.51 mg, NAD+ 500mg 607.76 mg); non vengono eseguiti test di lotto propri.',
        'audit.evervial.subscore_reasons.panelDepth': 'Copre solo i mg misurati (tutti i 17 report) e la purezza HPLC (12 su 17). Non sono pubblicati test su endotossine, sterilita o metalli pesanti.',
        'audit.evervial.subscore_reasons.entityTransparency': 'Nessuna ragione sociale, indirizzo fisico o numero telefonico pubblicato sul sito (solo email), sebbene EverVial lo dichiari apertamente mantenendo un approccio strettamente RUO.',
        'audit.evervial.subscore_reasons.dispatchReliability': 'Indica spedizione solo USA a $9.95 (gratuita da $150 di fiale) con apertura il 31 gennaio 2027; metodi di pagamento e cutoff non ancora attivi.',
        'audit.evervial.subscore_reasons.valuePerMg': 'Prezzi USA per mg molto competitivi (es. GHK-Cu 100mg $39 / $0.39/mg, BPC-157 10mg $39 / $3.90/mg, NAD+ 1000mg $82 / $0.082/mg) prima dello sconto partner del 15% con codice LABINDEX.',
        'audit.evervial.strengths.0': 'Documentazione molto trasparente: pubblica prices.csv e reports.csv (17 chiavi Janoshik) e chiarisce che tutti i report provengono dal produttore',
        'audit.evervial.strengths.1': 'Prezzi $/mg bassi negli USA su 27 composti (es. GHK-Cu 100mg $39, BPC-157 10mg $39, Epithalon 10mg $27) piu 15% di sconto con LABINDEX',
        'audit.evervial.strengths.2': 'Posizionamento rigorosamente solo per ricerca con numeri CAS, sequenze e nessuna affermazione sanitaria',
        'audit.evervial.weaknesses.0': 'Non esegue test di lotto propri; tutti i 17 COA Janoshik sono a nome del produttore e la fiala spedita puo provenire da un altro lotto',
        'audit.evervial.weaknesses.1': 'Nessun test per endotossine, sterilita o metalli pesanti pubblicato',
        'audit.evervial.weaknesses.2': 'Nessuna ragione sociale o sede fisica pubblicata e negozio in pre-lancio fino al 31 gennaio 2027',
        'audit.evervial.verdict': 'EverVial e un negozio USA in pre-lancio in apertura il 31 gennaio 2027 con prezzi $/mg competitivi e rara schiettezza: pubblica 17 chiavi Janoshik in CSV ma avvisa apertamente che i COA provengono dal produttore, possono non coincidere con il lotto spedito e non includono endotossine, sterilita o metalli pesanti.',
        'audit.evervial.summary': 'Fornitore USA in pre-lancio con apertura il 31 gennaio 2027, 27 composti, spedizione USA $9.95 (gratuita da $150) e CSV pubblici per prezzi e 17 report Janoshik del produttore. Nessuna entita legale indicata.',
    },
}

# 1. Validate i18n keys & numeric parity
raw_flat = dict(flatten(audit_src, f'audit.{slug}'))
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
blends['products'].extend(new_blend_products)
blends['reports'].extend(new_blend_reports)
BLENDS_PATH.write_text(json.dumps(blends, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

# 3. Merge into src/data/audit.json
entry = dict(audit_src)
entry['overallScore'] = overall(entry['subscores'])
entry['coaStats'] = coa_stats(entry['coaExamples'])
entry['panelLabels'] = [PANEL_LABELS[k] for k, on in entry['panels'].items() if on and k in PANEL_LABELS]
for p in entry['products']:
    eff = p['salePrice'] if p.get('salePrice') is not None else p['price']
    p['pricePerMg'] = round(eff / p['vialMg'], 3) if eff and p.get('vialMg') else None

bp = []
for p in new_blend_products:
    row = {k: v for k, v in p.items() if k != 'shop'}
    eff = row['salePrice'] if row.get('salePrice') is not None else row['price']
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

# 4. Merge i18n
for lang in LANGS:
    p = I18N_DEST / f'{lang}.json'
    data = json.loads(p.read_text(encoding='utf-8'))
    data.update(i18n_group[lang])
    p.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

ev = [v for v in vendors if v['slug'] == slug][0]
print(
    f"MERGED {slug}: rank={ev['rank']}/{len(vendors)} score={ev['overallScore']} "
    f"prods={len(ev['products'])} coas={ev['coaStats']['opened']}/{ev['coaStats']['portalVerified']} "
    f"fill={ev['coaStats']['fillMinPct']}-{ev['coaStats']['fillMaxPct']}% "
    f"blendProds={len(ev['blendProducts'])} blendCoas={len(ev['blendReports'])}"
)
