#!/usr/bin/env python3
"""Merge R12 Proton Supply (Proton Reagents LLC) audit and 5-language i18n into audit.json & src/i18n/data/*.json."""
import json
import re
import statistics
from collections import Counter
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIT_PATH = ROOT / 'src/data/audit.json'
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


slug = 'proton-supply'
read_at = '2026-12-27'

# Live catalog prices from https://protonsupply.com/peptides (Grand Opening 25% sale active through Jan 31, 2027)
products = [
    {'compound': 'bpc-157', 'shopProductName': 'BPC-157 10mg', 'vialMg': 10, 'price': 36.99, 'currency': 'USD', 'salePrice': 26.99, 'url': 'https://protonsupply.com/compounds/bpc-157', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'tb-500', 'shopProductName': 'TB-500 10mg', 'vialMg': 10, 'price': 59.99, 'currency': 'USD', 'salePrice': 44.99, 'url': 'https://protonsupply.com/compounds/tb-500', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'ghk-cu', 'shopProductName': 'GHK-Cu 50mg', 'vialMg': 50, 'price': 28.99, 'currency': 'USD', 'salePrice': 20.99, 'url': 'https://protonsupply.com/compounds/ghk-cu', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'mots-c', 'shopProductName': 'MOTS-c 10mg', 'vialMg': 10, 'price': 36.99, 'currency': 'USD', 'salePrice': 26.99, 'url': 'https://protonsupply.com/compounds/mots-c', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'selank', 'shopProductName': 'Selank 10mg', 'vialMg': 10, 'price': 34.99, 'currency': 'USD', 'salePrice': 25.99, 'url': 'https://protonsupply.com/compounds/selank', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'semax', 'shopProductName': 'Semax 10mg', 'vialMg': 10, 'price': 34.99, 'currency': 'USD', 'salePrice': 25.99, 'url': 'https://protonsupply.com/compounds/semax', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'epithalon', 'shopProductName': 'Epitalon 50mg', 'vialMg': 50, 'price': 89.99, 'currency': 'USD', 'salePrice': 66.99, 'url': 'https://protonsupply.com/compounds/epitalon-50', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'nad-plus', 'shopProductName': 'NAD+ 500mg', 'vialMg': 500, 'price': 54.99, 'currency': 'USD', 'salePrice': 40.99, 'url': 'https://protonsupply.com/compounds/nad-500', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'ss-31', 'shopProductName': 'SS-31 10mg', 'vialMg': 10, 'price': 49.99, 'currency': 'USD', 'salePrice': 36.99, 'url': 'https://protonsupply.com/compounds/ss-31', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
    {'compound': 'dsip', 'shopProductName': 'DSIP 15mg', 'vialMg': 15, 'price': 49.99, 'currency': 'USD', 'salePrice': 36.99, 'url': 'https://protonsupply.com/compounds/dsip', 'inStock': True, 'priceReadAt': read_at, 'stockReadAt': read_at},
]

# All 11 Freedom Diagnostics Testing COAs directly downloaded & read on coas.freedomdiagnosticstesting.com (2026-12-27)
coa_examples = [
    {
        'compound': 'bpc-157',
        'shopProductName': 'BPC-157 10mg (endotoxin pass)',
        'labelMg': 10,
        'measuredMg': 10.6,
        'purityPercent': 99.27,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231101 (lot BPC157-10-306-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231101.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'mots-c',
        'shopProductName': 'MOTS-c 10mg (endotoxin pass)',
        'labelMg': 10,
        'measuredMg': 10.61,
        'purityPercent': 99.07,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231103 (lot MOTC-10-299-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231103.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'ghk-cu',
        'shopProductName': 'GHK-Cu 50mg (endotoxin pass)',
        'labelMg': 50,
        'measuredMg': 54.79,
        'purityPercent': 99.9,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231105 (lot GHK-50-243-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231105.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'mots-c',
        'shopProductName': 'MOTS-c 40mg',
        'labelMg': 40,
        'measuredMg': 37.32,
        'purityPercent': 99.03,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231107 (lot MOTC-40-257-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231107.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'nad-plus',
        'shopProductName': 'NAD+ 500mg',
        'labelMg': 500,
        'measuredMg': 499.3,
        'purityPercent': 99.89,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231108 (lot NAD-500-261-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231108.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'epithalon',
        'shopProductName': 'Epitalon 50mg',
        'labelMg': 50,
        'measuredMg': 47.14,
        'purityPercent': 99.9,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231110 (lot EPI-50-245-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231110.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'ss-31',
        'shopProductName': 'SS-31 10mg',
        'labelMg': 10,
        'measuredMg': 11.75,
        'purityPercent': 99.74,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231112 (lot SS31-10-250-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231112.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'selank',
        'shopProductName': 'Selank 10mg',
        'labelMg': 10,
        'measuredMg': 9.81,
        'purityPercent': 99.8,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231113 (lot SELA-10-280-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231113.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'tb-500',
        'shopProductName': 'TB-500 10mg',
        'labelMg': 10,
        'measuredMg': 11.39,
        'purityPercent': 99.94,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231114 (lot TB500-10-258-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231114.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'semax',
        'shopProductName': 'Semax 10mg',
        'labelMg': 10,
        'measuredMg': 10.05,
        'purityPercent': 99.05,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231115 (lot SEMA-10-266-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231115.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
    {
        'compound': 'dsip',
        'shopProductName': 'DSIP 15mg',
        'labelMg': 15,
        'measuredMg': 17.15,
        'purityPercent': 99.13,
        'lab': 'Freedom Diagnostics Testing',
        'reportId': 'Prot2612231116 (lot DSIP-15-287-26)',
        'testDate': '2026-12-24',
        'dateType': 'reported',
        'url': 'https://coas.freedomdiagnosticstesting.com/Prot2612231116.pdf',
        'verifiable': True,
        'reportReadAt': read_at,
    },
]

audit_src = {
    'slug': slug,
    'name': 'Proton Supply',
    'shopUrl': 'https://protonsupply.com/',
    'region': 'US',
    'originCountry': 'US',
    'shipsTo': ['US'],
    'legalEntity': 'Proton Reagents LLC dba Proton Supply (Wyoming LLC, mailing address 11445 E Via Linda, Ste 2 #501, Scottsdale, AZ 85259)',
    'testingLabs': ['Freedom Diagnostics Testing'],
    'coaAccess': 'Public lot-linked COA library at /coa covering all 10 live catalog SKUs plus MOTS-c 40mg. All 11 opened reports resolve directly on coas.freedomdiagnosticstesting.com under client Proton Reagents LLC dba Proton Supply, reported 2026-12-24.',
    'coaExamples': coa_examples,
    'panels': {
        'hplc': True,
        'lcms': True,
        'mass': True,
        'endotoxin': True,
        'sterility': False,
        'heavyMetals': False,
    },
    'paymentMethods': ['Bank transfer (ACH)', 'Checkout payment options (not tested at checkout)'],
    'freeShippingThreshold': '$150 free 2-day US shipping ($9.95 flat below $150; $50 threshold Jan 1-11, 2027)',
    'dispatchInfo': 'Ships Monday through Thursday from Scottsdale / Phoenix Metro, Arizona (1:00 PM AZ cutoff, USPS/UPS 1-2 business days, vials stored at -20 C). Holiday break through Jan 3, 2027; dispatches resume Jan 4, 2027. US addresses only (excludes territories and APO/FPO/DPO).',
    'products': products,
    'subscores': {
        'labVerification': 9,
        'fillAccuracy': 7,
        'panelDepth': 5,
        'entityTransparency': 7,
        'dispatchReliability': 7,
        'valuePerMg': 9,
    },
    'subscore_reasons': {
        'labVerification': 'All 11 opened Freedom Diagnostics Testing PDFs resolve directly on the lab domain under client Proton Reagents LLC dba Proton Supply with matching catalog lot IDs.',
        'fillAccuracy': 'Measured net content across 11 verified lots spans 93.3%-117.5% of label (e.g. NAD+ 500mg 499.3 mg, Semax 10mg 10.05 mg, Selank 10mg 9.81 mg, SS-31 10mg 11.75 mg).',
        'panelDepth': 'Every report includes HPLC purity, LC-MS identity, and measured net mg; 3 sampled lots (BPC-157 10mg, MOTS-c 10mg, GHK-Cu 50mg) also pass endotoxin testing. No sterility or heavy-metals screens published.',
        'entityTransparency': 'Terms of Sale publish Wyoming LLC Proton Reagents LLC dba Proton Supply and a Scottsdale, AZ mailing address that match the client name printed on all 11 lab certificates.',
        'dispatchReliability': 'Shipping policy specifies Mon-Thu 1:00 PM AZ cutoff, USPS/UPS 1-2 day transit, -20 C storage, $9.95 flat shipping ($150 free threshold), and explicit holiday dispatch dates.',
        'valuePerMg': 'Highly competitive US $/mg pricing across all 10 live compounds (e.g. BPC-157 10mg $26.99 sale / $36.99 list, GHK-Cu 50mg $20.99 sale / $28.99 list, NAD+ 500mg $40.99 sale / $54.99 list).',
    },
    'strengths': [
        '11 of 11 sampled Freedom Diagnostics Testing reports verified directly on coas.freedomdiagnosticstesting.com under client Proton Reagents LLC dba Proton Supply (99.03%-99.94% HPLC purity)',
        'Named US legal entity (Proton Reagents LLC dba Proton Supply) and Scottsdale, AZ shipping origin match the lab certificates',
        'Very competitive US $/mg pricing plus multi-vial bundle discounts (10% on 3+, 15% on 5+, 25% on 10+ vials)',
    ],
    'weaknesses': [
        'Endotoxin testing was present on 3 of 11 opened reports; no sterility or ICP-MS heavy-metals panels were published',
        'Compact 10-SKU launch catalog (additional compounds marked coming soon) and US-only shipping',
        'No Friday-Sunday dispatch (ships Monday through Thursday only, with holiday break through Jan 3, 2027)',
    ],
    'verdict': 'Proton Supply (Proton Reagents LLC) launches with strong verification hygiene: all 11 sampled Freedom Diagnostics COAs resolve directly on the lab domain under its own LLC name (99.03%-99.94% purity, 93.3%-117.5% measured fill) paired with aggressive US $/mg pricing. Endotoxin screens cover 3 of 11 lots, while sterility and heavy-metals tests are not yet published.',
    'summary': 'Scottsdale, Arizona research supplier operated by Proton Reagents LLC dba Proton Supply. Ships US-only Monday through Thursday with 10 in-stock compounds and 11 Freedom Diagnostics portal-verified COAs.',
    'notes': 'Audited 2026-12-27 following submission from hello@protonsupply.com. All 11 PDFs downloaded directly from coas.freedomdiagnosticstesting.com (Prot2612231101, 1103, 1105, 1107, 1108, 1110, 1112, 1113, 1114, 1115, 1116), all reported 2026-12-24 under Proton Reagents LLC dba Proton Supply. Grand Opening 25% sale pricing active through Jan 31, 2027.',
    'sources': [
        'https://protonsupply.com/',
        'https://protonsupply.com/peptides',
        'https://protonsupply.com/coa',
        'https://protonsupply.com/about',
        'https://protonsupply.com/legal/terms',
        'https://protonsupply.com/legal/shipping',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231101.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231103.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231105.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231107.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231108.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231110.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231112.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231113.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231114.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231115.pdf',
        'https://coas.freedomdiagnosticstesting.com/Prot2612231116.pdf',
    ],
    'readAt': read_at,
}

i18n_group = {
    'de': {
        'audit.proton-supply.legalEntity': 'Proton Reagents LLC dba Proton Supply (Wyoming LLC, Postanschrift 11445 E Via Linda, Ste 2 #501, Scottsdale, AZ 85259)',
        'audit.proton-supply.coaAccess': 'Oeffentliche chargenverknuepfte COA-Bibliothek unter /coa fuer alle 10 verfuegbaren Katalog-SKUs plus MOTS-c 40mg. Alle 11 geoeffneten Berichte sind direkt auf coas.freedomdiagnosticstesting.com unter Auftraggeber Proton Reagents LLC dba Proton Supply abrufbar, Berichtsdatum 2026-12-24.',
        'audit.proton-supply.freeShippingThreshold': '$150 kostenloser 2-Tage-US-Versand ($9.95 pauschal unter $150; $50 Schwelle vom 1-11 Jan 2027)',
        'audit.proton-supply.dispatchInfo': 'Versand Montag bis Donnerstag aus Scottsdale / Phoenix Metro, Arizona (1:00 PM AZ Cutoff, USPS/UPS 1-2 Werktage, Lagerung bei -20 C). Feiertagspause bis 3 Jan 2027; Versand startet wieder am 4 Jan 2027. Nur US-Adressen (ohne Territorien und APO/FPO/DPO).',
        'audit.proton-supply.subscore_reasons.labVerification': 'Alle 11 geoeffneten PDFs von Freedom Diagnostics Testing sind direkt auf der Labordomain unter Auftraggeber Proton Reagents LLC dba Proton Supply mit passenden Katalog-Chargen abrufbar.',
        'audit.proton-supply.subscore_reasons.fillAccuracy': 'Der gemessene Nettogehalt ueber 11 gepruefte Chargen reicht von 93.3% bis 117.5% der Etikettangabe (z. B. NAD+ 500mg 499.3 mg, Semax 10mg 10.05 mg, Selank 10mg 9.81 mg, SS-31 10mg 11.75 mg).',
        'audit.proton-supply.subscore_reasons.panelDepth': 'Jeder Bericht enthaelt HPLC-Reinheit, LC-MS-Identitaet und gemessene mg; 3 gepruefte Chargen (BPC-157 10mg, MOTS-c 10mg, GHK-Cu 50mg) bestehen zusaetzlich Endotoxin-Tests. Keine Sterilitaets- oder Schwermetall-Screens veroeffentlicht.',
        'audit.proton-supply.subscore_reasons.entityTransparency': 'Die Terms of Sale nennen die Wyoming LLC Proton Reagents LLC dba Proton Supply und eine Adresse in Scottsdale, AZ, die mit dem Auftraggeber auf allen 11 Zertifikaten uebereinstimmen.',
        'audit.proton-supply.subscore_reasons.dispatchReliability': 'Die Versandrichtlinie nennt Mo-Do 1:00 PM AZ Cutoff, USPS/UPS 1-2 Tage Laufzeit, -20 C Lagerung, $9.95 Pauschale ($150 Freigrenze) und klare Feiertagsdaten.',
        'audit.proton-supply.subscore_reasons.valuePerMg': 'Sehr guenstige US-$/mg-Preise ueber alle 10 Live-Substanzen (z. B. BPC-157 10mg $26.99 Sale / $36.99 regulaer, GHK-Cu 50mg $20.99 Sale / $28.99 regulaer, NAD+ 500mg $40.99 Sale / $54.99 regulaer).',
        'audit.proton-supply.strengths.0': '11 von 11 geprueften Berichten von Freedom Diagnostics Testing direkt auf coas.freedomdiagnosticstesting.com unter Proton Reagents LLC dba Proton Supply verifiziert (99.03%-99.94% HPLC-Reinheit)',
        'audit.proton-supply.strengths.1': 'Offen genannte US-Gesellschaft (Proton Reagents LLC dba Proton Supply) und Versandstandort Scottsdale, AZ stimmen mit den Zertifikaten ueberein',
        'audit.proton-supply.strengths.2': 'Sehr scharfe US-$/mg-Preise plus Staffelrabatte (10% ab 3+, 15% ab 5+, 25% ab 10+ Vials)',
        'audit.proton-supply.weaknesses.0': 'Endotoxin-Tests lagen bei 3 von 11 geoeffneten Berichten vor; Sterilitaets- und ICP-MS-Schwermetall-Panels sind nicht veroeffentlicht',
        'audit.proton-supply.weaknesses.1': 'Kompakter Startkatalog mit 10-SKU-Auswahl (weitere Substanzen angekuendigt) und Versand nur innerhalb der USA',
        'audit.proton-supply.weaknesses.2': 'Kein Versand von Freitag bis Sonntag (nur Montag bis Donnerstag, Feiertagspause bis 3 Jan 2027)',
        'audit.proton-supply.verdict': 'Proton Supply (Proton Reagents LLC) startet mit sehr sauberer Verifizierungs-Hygiene: Alle 11 geprueften Freedom-Diagnostics-COAs lassen sich direkt auf der Labordomain unter eigenem LLC-Namen abrufen (99.03%-99.94% Reinheit, 93.3%-117.5% gemessene Fuellmenge) bei sehr scharfen US-$/mg-Preisen. Endotoxin-Tests decken 3 von 11 Chargen ab; Sterilitaet und Schwermetalle fehlen noch.',
        'audit.proton-supply.summary': 'US-Forschungsanbieter aus Scottsdale, Arizona, betrieben von Proton Reagents LLC dba Proton Supply. Versand nur in den USA (Mo-Do) mit 10 lagernden Substanzen und 11 im Laborportal verifizierten Freedom-Diagnostics-COAs.',
    },
    'es': {
        'audit.proton-supply.legalEntity': 'Proton Reagents LLC dba Proton Supply (LLC de Wyoming, direccion postal 11445 E Via Linda, Ste 2 #501, Scottsdale, AZ 85259)',
        'audit.proton-supply.coaAccess': 'Biblioteca publica de COA vinculada por lote en /coa que cubre los 10 SKU en stock mas MOTS-c 40mg. Los 11 informes abiertos cargan directamente en coas.freedomdiagnosticstesting.com a nombre de Proton Reagents LLC dba Proton Supply, fecha 2026-12-24.',
        'audit.proton-supply.freeShippingThreshold': '$150 envio gratuito de 2 dias en EE. UU. ($9.95 tarifa fija por debajo de $150; umbral de $50 del 1-11 ene 2027)',
        'audit.proton-supply.dispatchInfo': 'Envia de lunes a jueves desde Scottsdale / Phoenix Metro, Arizona (corte 1:00 PM AZ, USPS/UPS 1-2 dias habiles, almacenamiento a -20 C). Pausa festiva hasta el 3 ene 2027; reanuda el 4 ene 2027. Solo EE. UU. (sin territorios ni APO/FPO/DPO).',
        'audit.proton-supply.subscore_reasons.labVerification': 'Los 11 PDF abiertos de Freedom Diagnostics Testing se verifican directamente en el dominio del laboratorio a nombre de Proton Reagents LLC dba Proton Supply con lotes coincidentes.',
        'audit.proton-supply.subscore_reasons.fillAccuracy': 'El contenido neto medido en 11 lotes verificados oscila entre 93.3% y 117.5% de la etiqueta (p. ej. NAD+ 500mg 499.3 mg, Semax 10mg 10.05 mg, Selank 10mg 9.81 mg, SS-31 10mg 11.75 mg).',
        'audit.proton-supply.subscore_reasons.panelDepth': 'Cada informe incluye pureza HPLC, identidad LC-MS y mg netos; 3 lotes (BPC-157 10mg, MOTS-c 10mg, GHK-Cu 50mg) tambien aprueban endotoxinas. Sin pruebas de esterilidad ni metales pesados.',
        'audit.proton-supply.subscore_reasons.entityTransparency': 'Los terminos publican la entidad Proton Reagents LLC dba Proton Supply y la direccion en Scottsdale, AZ, coincidentes con los 11 certificados.',
        'audit.proton-supply.subscore_reasons.dispatchReliability': 'La politica detalla corte lun-jue 1:00 PM AZ, USPS/UPS 1-2 dias, almacenamiento -20 C, envio fijo de $9.95 (gratis desde $150) y fechas festivas.',
        'audit.proton-supply.subscore_reasons.valuePerMg': 'Precios $/mg muy competitivos en los 10 compuestos activos (p. ej. BPC-157 10mg $26.99 oferta / $36.99 lista, GHK-Cu 50mg $20.99 oferta / $28.99 lista, NAD+ 500mg $40.99 oferta / $54.99 lista).',
        'audit.proton-supply.strengths.0': '11 de 11 informes de Freedom Diagnostics Testing verificados directamente en coas.freedomdiagnosticstesting.com bajo Proton Reagents LLC dba Proton Supply (99.03%-99.94% pureza HPLC)',
        'audit.proton-supply.strengths.1': 'Entidad legal estadounidense (Proton Reagents LLC dba Proton Supply) y origen en Scottsdale, AZ coincidentes con los certificados',
        'audit.proton-supply.strengths.2': 'Precios $/mg muy competitivos mas descuentos por volumen (10% en 3+, 15% en 5+, 25% en 10+ viales)',
        'audit.proton-supply.weaknesses.0': 'Pruebas de endotoxinas presentes en 3 de 11 informes; no se publican paneles de esterilidad ni metales pesados ICP-MS',
        'audit.proton-supply.weaknesses.1': 'Catalogo inicial compacto de 10-SKU (mas compuestos proximamente) y envio solo dentro de EE. UU.',
        'audit.proton-supply.weaknesses.2': 'Sin envios de viernes a domingo (solo lunes a jueves, pausa hasta el 3 ene 2027)',
        'audit.proton-supply.verdict': 'Proton Supply (Proton Reagents LLC) debuta con una verificacion muy solida: los 11 COA de Freedom Diagnostics se confirman en el dominio del laboratorio bajo su propia LLC (99.03%-99.94% de pureza, 93.3%-117.5% de contenido) con precios $/mg agresivos. Endotoxinas en 3 de 11 lotes; aun sin esterilidad ni metales pesados.',
        'audit.proton-supply.summary': 'Proveedor de investigacion en Scottsdale, Arizona, operado por Proton Reagents LLC dba Proton Supply. Envia solo en EE. UU. de lunes a jueves con 10 compuestos en stock y 11 COA verificados en Freedom Diagnostics.',
    },
    'fr': {
        'audit.proton-supply.legalEntity': 'Proton Reagents LLC dba Proton Supply (Wyoming LLC, adresse postale 11445 E Via Linda, Ste 2 #501, Scottsdale, AZ 85259)',
        'audit.proton-supply.coaAccess': 'Bibliotheque publique de COA liee aux lots sur /coa couvrant les 10 SKU en stock plus MOTS-c 40mg. Les 11 rapports ouverts s affichent directement sur coas.freedomdiagnosticstesting.com au nom de Proton Reagents LLC dba Proton Supply, emis le 2026-12-24.',
        'audit.proton-supply.freeShippingThreshold': '$150 livraison US gratuite en 2 jours ($9.95 forfaitaire sous $150 ; seuil a $50 du 1-11 jan 2027)',
        'audit.proton-supply.dispatchInfo': 'Expedie du lundi au jeudi depuis Scottsdale / Phoenix Metro, Arizona (limite 1:00 PM AZ, USPS/UPS 1-2 jours ouvres, stockage a -20 C). Pause des fetes jusqu au 3 jan 2027 ; reprise le 4 jan 2027. Etats-Unis uniquement (hors territoires et APO/FPO/DPO).',
        'audit.proton-supply.subscore_reasons.labVerification': 'Les 11 PDF de Freedom Diagnostics Testing s ouvrent directement sur le domaine du laboratoire au nom de Proton Reagents LLC dba Proton Supply avec lots correspondants.',
        'audit.proton-supply.subscore_reasons.fillAccuracy': 'Le contenu net mesure sur 11 lots verifies va de 93.3% a 117.5% de l etiquette (ex. NAD+ 500mg 499.3 mg, Semax 10mg 10.05 mg, Selank 10mg 9.81 mg, SS-31 10mg 11.75 mg).',
        'audit.proton-supply.subscore_reasons.panelDepth': 'Chaque rapport inclut purete HPLC, identite LC-MS et mg nets ; 3 lots (BPC-157 10mg, MOTS-c 10mg, GHK-Cu 50mg) passent aussi les endotoxines. Aucun test de sterilite ou metaux lourds publie.',
        'audit.proton-supply.subscore_reasons.entityTransparency': 'Les conditions publient Proton Reagents LLC dba Proton Supply et une adresse a Scottsdale, AZ correspondant au client sur les 11 certificats.',
        'audit.proton-supply.subscore_reasons.dispatchReliability': 'La politique precise l heure limite lun-jeu 1:00 PM AZ, USPS/UPS 1-2 jours, stockage -20 C, forfait $9.95 (gratuit des $150) et dates de fetes.',
        'audit.proton-supply.subscore_reasons.valuePerMg': 'Tarifs US $/mg tres competitifs sur les 10 composes actifs (ex. BPC-157 10mg $26.99 promo / $36.99 tarif, GHK-Cu 50mg $20.99 promo / $28.99 tarif, NAD+ 500mg $40.99 promo / $54.99 tarif).',
        'audit.proton-supply.strengths.0': '11 sur 11 rapports de Freedom Diagnostics Testing verifies sur coas.freedomdiagnosticstesting.com sous Proton Reagents LLC dba Proton Supply (99.03%-99.94% purete HPLC)',
        'audit.proton-supply.strengths.1': 'Entite legale US nommee (Proton Reagents LLC dba Proton Supply) et origine Scottsdale, AZ concordant avec les certificats',
        'audit.proton-supply.strengths.2': 'Tarifs US $/mg tres bas plus remises par volume (10% des 3+, 15% des 5+, 25% des 10+ flacons)',
        'audit.proton-supply.weaknesses.0': 'Tests d endotoxines sur 3 des 11 rapports ; aucun panel sterilite ou metaux lourds ICP-MS publie',
        'audit.proton-supply.weaknesses.1': 'Catalogue de lancement compact de 10-SKU (autres composes a venir) et livraison US uniquement',
        'audit.proton-supply.weaknesses.2': 'Pas d expedition du vendredi au dimanche (lundi au jeudi uniquement, pause jusqu au 3 jan 2027)',
        'audit.proton-supply.verdict': 'Proton Supply (Proton Reagents LLC) demarre avec une excellente rigueur de verification : les 11 COA Freedom Diagnostics se verifient sur le domaine du laboratoire sous sa propre LLC (99.03%-99.94% de purete, 93.3%-117.5% de remplissage) a des tarifs US $/mg tres bas. Endotoxines sur 3 des 11 lots ; sterilite et metaux lourds absents.',
        'audit.proton-supply.summary': 'Fournisseur de recherche a Scottsdale, Arizona, gere par Proton Reagents LLC dba Proton Supply. Expedie aux Etats-Unis du lundi au jeudi avec 10 composes en stock et 11 COA Freedom Diagnostics verifies.',
    },
    'it': {
        'audit.proton-supply.legalEntity': 'Proton Reagents LLC dba Proton Supply (Wyoming LLC, indirizzo postale 11445 E Via Linda, Ste 2 #501, Scottsdale, AZ 85259)',
        'audit.proton-supply.coaAccess': 'Libreria pubblica COA collegata ai lotti su /coa per tutti i 10 SKU disponibili piu MOTS-c 40mg. Tutti gli 11 report aperti sono verificabili su coas.freedomdiagnosticstesting.com a nome di Proton Reagents LLC dba Proton Supply, data 2026-12-24.',
        'audit.proton-supply.freeShippingThreshold': '$150 spedizione gratuita USA in 2 giorni ($9.95 fissa sotto $150; soglia $50 dal 1-11 gen 2027)',
        'audit.proton-supply.dispatchInfo': 'Spedisce da lunedi a giovedi da Scottsdale / Phoenix Metro, Arizona (cutoff 1:00 PM AZ, USPS/UPS 1-2 giorni lavorativi, conservazione a -20 C). Pausa festiva fino al 3 gen 2027; riprende il 4 gen 2027. Solo USA (esclusi territori e APO/FPO/DPO).',
        'audit.proton-supply.subscore_reasons.labVerification': 'Tutti gli 11 PDF di Freedom Diagnostics Testing si aprono direttamente sul dominio del laboratorio a nome di Proton Reagents LLC dba Proton Supply con lotti corrispondenti.',
        'audit.proton-supply.subscore_reasons.fillAccuracy': 'Il contenuto netto misurato su 11 lotti verificati varia dal 93.3% al 117.5% dell etichetta (es. NAD+ 500mg 499.3 mg, Semax 10mg 10.05 mg, Selank 10mg 9.81 mg, SS-31 10mg 11.75 mg).',
        'audit.proton-supply.subscore_reasons.panelDepth': 'Ogni report include purezza HPLC, identita LC-MS e mg netti; 3 lotti (BPC-157 10mg, MOTS-c 10mg, GHK-Cu 50mg) superano anche il test endotossine. Nessun test sterilita o metalli pesanti pubblicato.',
        'audit.proton-supply.subscore_reasons.entityTransparency': 'I termini pubblicano Proton Reagents LLC dba Proton Supply e un indirizzo a Scottsdale, AZ che coincide con il cliente su tutti gli 11 certificati.',
        'audit.proton-supply.subscore_reasons.dispatchReliability': 'La policy indica cutoff lun-gio 1:00 PM AZ, USPS/UPS 1-2 giorni, conservazione -20 C, spedizione fissa $9.95 (gratuita da $150) e date festive.',
        'audit.proton-supply.subscore_reasons.valuePerMg': 'Prezzi USA $/mg molto competitivi su tutti i 10 composti live (es. BPC-157 10mg $26.99 promo / $36.99 listino, GHK-Cu 50mg $20.99 promo / $28.99 listino, NAD+ 500mg $40.99 promo / $54.99 listino).',
        'audit.proton-supply.strengths.0': '11 su 11 report di Freedom Diagnostics Testing verificati direttamente su coas.freedomdiagnosticstesting.com sotto Proton Reagents LLC dba Proton Supply (99.03%-99.94% purezza HPLC)',
        'audit.proton-supply.strengths.1': 'Entita legale USA dichiarata (Proton Reagents LLC dba Proton Supply) e sede a Scottsdale, AZ coerenti con i certificati',
        'audit.proton-supply.strengths.2': 'Prezzi USA $/mg molto bassi piu sconti quantita (10% su 3+, 15% su 5+, 25% su 10+ fiale)',
        'audit.proton-supply.weaknesses.0': 'Test endotossine presenti su 3 di 11 report; nessun pannello sterilita o metalli pesanti ICP-MS pubblicato',
        'audit.proton-supply.weaknesses.1': 'Catalogo di lancio compatto da 10-SKU (altri composti in arrivo) e spedizione solo negli USA',
        'audit.proton-supply.weaknesses.2': 'Nessuna spedizione da venerdi a domenica (solo lunedi-giovedi, pausa fino al 3 gen 2027)',
        'audit.proton-supply.verdict': 'Proton Supply (Proton Reagents LLC) debutta con ottima igiene di verifica: tutti gli 11 COA Freedom Diagnostics sono confermati sul dominio del laboratorio sotto la propria LLC (99.03%-99.94% purezza, 93.3%-117.5% riempimento) con prezzi USA $/mg aggressivi. Endotossine su 3 di 11 lotti; sterilita e metalli pesanti assenti.',
        'audit.proton-supply.summary': 'Fornitore di ricerca a Scottsdale, Arizona, gestito da Proton Reagents LLC dba Proton Supply. Spedisce solo negli USA da lunedi a giovedi con 10 composti in stock e 11 COA Freedom Diagnostics verificati.',
    },
}

# Validate numeric parity across all 4 translations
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

entry = dict(audit_src)
entry['overallScore'] = overall(entry['subscores'])
entry['coaStats'] = coa_stats(entry['coaExamples'])
entry['panelLabels'] = [PANEL_LABELS[k] for k, on in entry['panels'].items() if on and k in PANEL_LABELS]
for p in entry['products']:
    eff = p['salePrice'] if p.get('salePrice') is not None else p['price']
    p['pricePerMg'] = round(eff / p['vialMg'], 3) if eff and p.get('vialMg') else None
entry['blendProducts'] = []
entry['blendReports'] = []

vendors = json.loads(AUDIT_PATH.read_text(encoding='utf-8'))
vendors = [v for v in vendors if v['slug'] != slug]
vendors.append(entry)
vendors.sort(key=lambda x: -x['overallScore'])
for i, v in enumerate(vendors, 1):
    v['rank'] = i
AUDIT_PATH.write_text(json.dumps(vendors, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

for lang in LANGS:
    p = I18N_DEST / f'{lang}.json'
    data = json.loads(p.read_text(encoding='utf-8'))
    data.update(i18n_group[lang])
    p.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

ps = [v for v in vendors if v['slug'] == slug][0]
print(
    f"MERGED {slug}: rank={ps['rank']}/{len(vendors)} score={ps['overallScore']} "
    f"prods={len(ps['products'])} coas={ps['coaStats']['opened']}/{ps['coaStats']['portalVerified']} "
    f"fill={ps['coaStats']['fillMinPct']}-{ps['coaStats']['fillMaxPct']}%"
)
