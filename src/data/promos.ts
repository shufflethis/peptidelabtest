import type { Lang } from '../i18n';

export interface SeasonalPromoText {
  badge: string;
  headline: string;
  summary: string;
  windowLabel: string;
  ctaLabel: string;
}

export interface SeasonalPromo {
  id: string;
  slug: string;
  brand: string;
  code?: string;
  startsAt: string;
  endsAt: string;
  ctaUrl: string;
  isSponsored: boolean;
  scopes: Array<'banner' | 'deals' | 'review'>;
  langOnly?: Lang;
  copy: {
    en: SeasonalPromoText;
    de?: SeasonalPromoText;
  };
}

export const SEASONAL_PROMOS: SeasonalPromo[] = [
  {
    id: 'arctic-xmas-bogo-2026',
    slug: 'arctic-lab-supply',
    brand: 'Arctic Lab Supply',
    startsAt: '2026-12-24T00:00:00Z',
    endsAt: '2026-12-28T05:59:59Z',
    ctaUrl: 'https://arcticlabsupply.com/?ref=VENDORS',
    isSponsored: true,
    scopes: ['banner', 'deals', 'review'],
    copy: {
      en: {
        badge: 'Holiday Partner Offer · Ends Sun Dec 27 (11:59 PM AKST)',
        headline: 'Arctic Lab Supply Christmas BOGO + Free Travel Case ($99+)',
        summary:
          'Buy 1, get 1 free on single third-party lab-tested research items (GHK-Cu, BPC-157, MOTS-C, KLOW, Glow) plus a free hard travel case on orders over $99 through Dec 27, 2026. BOGO applies automatically in cart via our partner link (no promo code needed at checkout). Strictly Research Use Only (RUO).',
        windowLabel: 'Ends Dec 27',
        ctaLabel: 'Claim Arctic BOGO Offer',
      },
      de: {
        badge: 'Weihnachts-Partnerangebot · Endet So 27.12. (23:59 AKST)',
        headline: 'Arctic Lab Supply Weihnachts-BOGO + Gratis-Travel-Case (ab 99 USD)',
        summary:
          'Buy 1, Get 1 Free auf laborgepruefte Einzelartikel (GHK-Cu, BPC-157, MOTS-C, KLOW, Glow) plus kostenloses Hard-Travel-Case ab 99 USD bis 27.12.2026. Der BOGO-Rabatt greift automatisch im Warenkorb ueber unseren Partner-Link (kein Gutscheincode im Checkout noetig). Strikt nur Forschungszwecke (RUO).',
        windowLabel: 'Endet 27.12.',
        ctaLabel: 'Arctic BOGO oeffnen',
      },
    },
  },
  {
    id: 'arctic-bogo-tonight-2026',
    slug: 'arctic-lab-supply',
    brand: 'Arctic Lab Supply',
    startsAt: '2026-12-28T09:00:00Z',
    endsAt: '2026-12-29T08:59:59Z',
    ctaUrl: 'https://arcticlabsupply.com/?ref=VENDORS',
    isSponsored: true,
    scopes: ['banner', 'deals', 'review'],
    copy: {
      en: {
        badge: 'Live Right Now · Ends Tonight 11:59 PM AKST',
        headline: 'Arctic Lab Supply Flash BOGO: Buy 1, Get 1 Free (Ends Midnight AKST)',
        summary:
          'Active now through 11:59 PM Alaska time (Dec 28): Buy 1, get 1 free automatically in cart via our verified partner link (promo codes do not stack during BOGO; orders still qualify via our partner link). Strictly Research Use Only (RUO).',
        windowLabel: 'Ends 11:59 PM AKST',
        ctaLabel: 'Claim Arctic BOGO Now',
      },
      de: {
        badge: 'Jetzt aktiv · Endet um 23:59 AKST (08:59 UTC)',
        headline: 'Arctic Lab Supply Flash-BOGO: 1 kaufen, 1 gratis (nur noch heute Nacht AKST)',
        summary:
          'Jetzt aktiv bis 23:59 Uhr Alaska-Zeit (08:59 UTC / 09:59 MEZ): Buy 1, Get 1 Free automatisch im Warenkorb ueber unseren Partner-Link (Gutscheincodes sind waehrend BOGO nicht kombinierbar; Bestellungen ueber den Partner-Link zaehlen voll). Strikt nur Laborforschung (RUO).',
        windowLabel: 'Endet 23:59 AKST',
        ctaLabel: 'Arctic BOGO jetzt oeffnen',
      },
    },
  },
  {
    id: 'licensed-holiday-bogo-2026',
    slug: 'licensed-peptides',
    brand: 'LicensedPeptides',
    startsAt: '2026-12-24T00:00:00Z',
    endsAt: '2027-01-01T05:59:59Z',
    ctaUrl: 'https://licensedpeptides.com/ref/77181/',
    isSponsored: true,
    scopes: ['banner', 'deals', 'review'],
    copy: {
      en: {
        badge: 'Holiday Partner Offer · Through Dec 31, 2026',
        headline: 'LicensedPeptides Holiday BOGO: Buy 1, Get Any 1 Free',
        summary:
          'Holiday offer reported Dec 24, 2026: choose one research product and get any second item free (no promo code required; verify live cart eligibility at licensedpeptides.com). Strictly Research Use Only (RUO).',
        windowLabel: 'Through Dec 31',
        ctaLabel: 'Open LicensedPeptides',
      },
      de: {
        badge: 'Feiertags-Partnerangebot · Bis 31.12.2026',
        headline: 'LicensedPeptides Feiertags-BOGO: 1 kaufen, 1 gratis waehlen',
        summary:
          'Gemeldetes Feiertagsangebot (Stand 24.12.2026): 1 Forschungsprodukt waehlen und ein weiteres Produkt gratis erhalten (ohne Code; aktuelle Warenkorb-Bedingungen direkt bei licensedpeptides.com pruefen). Nur fuer Laborforschung (RUO).',
        windowLabel: 'Bis 31.12.',
        ctaLabel: 'Zu LicensedPeptides',
      },
    },
  },
  {
    id: 'limitless-newyear-2027',
    slug: 'limitless-life-nootropics',
    brand: 'Limitless Biotech',
    startsAt: '2026-12-28T05:00:00Z',
    endsAt: '2027-01-02T05:59:59Z',
    ctaUrl: 'https://www.limitlesslifenootropics.com/?_ef_transaction_id=&oid=1&affid=11048',
    isSponsored: true,
    // Strictly scoped to the English review page per written partner approval (no coupon/deal-page placement).
    scopes: ['review'],
    langOnly: 'en',
    copy: {
      en: {
        badge: "New Year's Sale · Dec 28, 2026 to Jan 1, 2027",
        headline: 'Limitless Biotech: 30% Off Sitewide (Auto-Applied at Checkout)',
        summary:
          "Official New Year's Sale running December 28, 2026 through January 1, 2027: 30% off sitewide, automatically applied at checkout with no promo code required. Strictly Research Use Only (RUO).",
        windowLabel: 'Dec 28 to Jan 1',
        ctaLabel: 'Visit Limitless Biotech',
      },
    },
  },
  {
    id: 'realpeptides-newyear-2027',
    slug: 'real-peptides',
    brand: 'Real Peptides',
    startsAt: '2026-12-26T00:00:00Z',
    endsAt: '2027-01-02T05:59:59Z',
    ctaUrl: 'https://www.realpeptides.co/ref/peptidelabtest',
    isSponsored: true,
    scopes: ['banner', 'deals', 'review'],
    copy: {
      en: {
        badge: "Early New Year Sale · Through Jan 1, 2027",
        headline: 'Real Peptides Early New Year Sale: Up to 70% Off Sitewide',
        summary:
          'Official early New Year sale active through January 1, 2027: up to 70% off sitewide with discounts automatically applied at checkout (no promo code needed). Strictly Research Use Only (RUO).',
        windowLabel: 'Through Jan 1',
        ctaLabel: 'Open Real Peptides Sale',
      },
      de: {
        badge: 'Neujahrs-Sale · Bis 01.01.2027',
        headline: 'Real Peptides Neujahrs-Sale: Bis zu 70 % Rabatt im Shop',
        summary:
          'Offizieller frueher Neujahrs-Sale bis 01.01.2027: bis zu 70 % Rabatt auf ausgewaehlte Produkte, automatisch im Checkout abgezogen (kein Gutscheincode noetig). Strikt nur Forschungszwecke (RUO).',
        windowLabel: 'Bis 01.01.',
        ctaLabel: 'Zum Real Peptides Sale',
      },
    },
  },
  {
    id: 'peptidprofi-newyear-2027',
    slug: 'peptidprofi',
    brand: 'PeptidProfi',
    code: 'LABINDEX',
    startsAt: '2026-12-28T00:00:00Z',
    endsAt: '2027-01-04T22:59:59Z',
    ctaUrl: 'https://peptidprofi.de/new-year?ref=LABINDEX',
    isSponsored: true,
    scopes: ['banner', 'deals', 'review'],
    copy: {
      en: {
        badge: 'EU New Year Offer · Jan 1 to Jan 4 (Stacks With LABINDEX)',
        headline: 'PeptidProfi New Year: Up to €109.80 in Free Peptides + 10% Off (LABINDEX)',
        summary:
          'EU/DE New Year offer running Jan 1 through Jan 4, 2027 (23:59 CET): 1 free peptide on orders from €119 (GHK-Cu, KPV, BPC-157, or Melanotan I) and a 2nd free peptide from €179 (Retatrutide, Tesamorelin, or Cagrilintide), worth up to €109.80 total. Stacks with 10% code LABINDEX. Strictly Research Use Only (RUO).',
        windowLabel: 'Jan 1 to Jan 4',
        ctaLabel: 'Open PeptidProfi New Year Offer',
      },
      de: {
        badge: 'Neujahrs-Aktion · 01.01. bis 04.01. (Kombiniert mit LABINDEX)',
        headline: 'PeptidProfi New Year: Bis 109,80 EUR Gratis-Peptide + 10 % Rabatt (LABINDEX)',
        summary:
          'Offizielle Neujahrs-Aktion vom 01.01. bis 04.01.2027 (23:59 CET): ab 119 EUR Warenwert 1 Peptid gratis (GHK-Cu, KPV, BPC-157 oder Melanotan I), ab 179 EUR zusaetzlich ein zweites Peptid gratis (Retatrutide, Tesamorelin oder Cagrilintide) im Wert bis 109,80 EUR. Gilt zusaetzlich zum 10-%-Code LABINDEX. Strikt nur Laborforschung (RUO).',
        windowLabel: '01.01. bis 04.01.',
        ctaLabel: 'PeptidProfi Neujahrs-Deal oeffnen',
      },
    },
  },
  {
    id: 'evervial-first500-giveaway-2027',
    slug: 'evervial',
    brand: 'EverVial',
    code: 'LABINDEX',
    startsAt: '2026-12-29T00:00:00Z',
    endsAt: '2027-02-01T07:59:59Z',
    ctaUrl: 'https://evervial.com/LABINDEX/first-500',
    isSponsored: true,
    scopes: ['banner', 'deals', 'review'],
    copy: {
      en: {
        badge: 'US Launch Giveaway · Draw Jan 31, 2027 (Free Entry)',
        headline: 'EverVial First-500 Giveaway: Win 10 Vials of BPC-157 10mg + Free First Delivery',
        summary:
          'EverVial opens ordering on Jan 31, 2027. Pick one of 500 numbered caps for free to enter the Jan 31 drawing for 10 vials of BPC-157 10mg, plus free first delivery on opening day (stacks with 15% code LABINDEX). Open to US addresses, age 21+ only. Vials are strictly for laboratory research use only (RUO). Affiliate disclosure: we earn a commission on qualifying orders placed through this link.',
        windowLabel: 'Draw Jan 31',
        ctaLabel: 'Pick a Free Cap (21+ US)',
      },
      de: {
        badge: 'US-Launch-Gewinnspiel · Ziehung 31.01.2027 (Kostenlos)',
        headline: 'EverVial First-500 Giveaway: 10 Vials BPC-157 10mg gewinnen + Gratis-Erstversand',
        summary:
          'EverVial startet den Verkauf am 31.01.2027. Kostenlos eine von 500 nummerierten Kappen waehlen fuer die Ziehung am 31.01. (10 Vials BPC-157 10mg) plus kostenloser Erstversand zum Start (kombiniert mit 15-%-Code LABINDEX). Nur fuer Teilnehmer ab 21 Jahren mit US-Adresse. Vials sind strikt nur fuer die Laborforschung bestimmt (RUO). Partner-Hinweis: Wir erhalten eine Provision auf qualifizierte Bestellungen ueber diesen Link.',
        windowLabel: 'Ziehung 31.01.',
        ctaLabel: 'Kostenlose Kappe waehlen (US 21+)',
      },
    },
  },
  {
    id: 'purple-glp-bogo-2026',
    slug: 'purple-peptides',
    brand: 'Purple Peptides',
    startsAt: '2026-12-29T16:00:00Z',
    endsAt: '2026-12-31T07:59:59Z',
    ctaUrl: 'https://purplepeptides.net/p/LABINDEX',
    isSponsored: true,
    scopes: ['banner', 'deals', 'review'],
    copy: {
      en: {
        badge: 'Flash GLP BOGO · Ends Wed Dec 30 Midnight PT',
        headline: 'Purple Peptides GLP BOGO: Reta-PP & Tirz 2-for-1 + Free 3 mL BAC Water',
        summary:
          'Limited-time GLP BOGO free through Wednesday Dec 30, 2026 midnight Pacific: Reta-PP (5mg $49, 10mg $119, 30mg $219 for 2 vials) and Tirzepatide (10mg $99, 30mg $189 for 2 vials), plus 1 free 3 mL BAC water per pair and free US shipping over $199. Auto-applied in cart (does not stack with discount codes). Strictly Research Use Only (RUO).',
        windowLabel: 'Ends Dec 30 PT',
        ctaLabel: 'Open Purple Peptides BOGO',
      },
      de: {
        badge: 'Flash GLP-BOGO · Endet Mi 30.12. Mitternacht PT',
        headline: 'Purple Peptides GLP-BOGO: Reta-PP & Tirz 2-fuer-1 + Gratis 3 mL BAC Water',
        summary:
          'Zeitlich begrenztes GLP-BOGO bis Mittwoch 30.12.2026 Mitternacht Pacific (Do 31.12. 08:59 MEZ): Reta-PP (5mg 49 USD, 10mg 119 USD, 30mg 219 USD fuer 2 Vials) und Tirzepatid (10mg 99 USD, 30mg 189 USD fuer 2 Vials) plus 1 gratis 3 mL BAC Water pro Paar und Gratis-US-Versand ab 199 USD. Automatisch im Warenkorb (nicht mit Codes kombinierbar). Strikt nur Laborforschung (RUO).',
        windowLabel: 'Endet 30.12. PT',
        ctaLabel: 'Purple Peptides BOGO oeffnen',
      },
    },
  },
  {
    id: 'purple-newyear-bogo-1usd-2027',
    slug: 'purple-peptides',
    brand: 'Purple Peptides',
    startsAt: '2026-12-31T16:00:00Z',
    endsAt: '2027-01-02T07:59:59Z',
    ctaUrl: 'https://purplepeptides.net/p/LABINDEX',
    isSponsored: true,
    scopes: ['banner', 'deals', 'review'],
    copy: {
      en: {
        badge: "New Year's 48h Event · Ends Fri Jan 1 Midnight PT",
        headline: "Purple Peptides New Year's Event: Buy 1, Get 1 for $1 (Vials & Blends)",
        summary:
          '48-hour New Year sale running through Friday Jan 1, 2027 midnight Pacific: buy one single compound or blend and get the second matching vial for $1 (e.g. 2x Reta-PP 10mg $120, 2x BPC-157 10mg $80, 2x GHK-Cu 50mg $50; excludes kits, BAC water, and Purple Volume Box; does not stack with discount codes). Strictly Research Use Only (RUO).',
        windowLabel: 'Ends Jan 1 PT',
        ctaLabel: 'Open Purple Peptides $1 BOGO',
      },
      de: {
        badge: 'Neujahrs-48h-Aktion · Endet Fr 01.01. Mitternacht PT',
        headline: 'Purple Peptides Neujahrs-Aktion: 1 kaufen, 2. Vial fuer 1 USD (Vials & Blends)',
        summary:
          '48-Stunden-Neujahrsaktion bis Freitag 01.01.2027 Mitternacht Pacific (Sa 02.01. 08:59 MEZ): 1 Einzel-Peptid oder Blend kaufen und die zweite gleiche Vial fuer 1 USD erhalten (z. B. 2x Reta-PP 10mg 120 USD, 2x BPC-157 10mg 80 USD, 2x GHK-Cu 50mg 50 USD; ohne Kits, BAC Water und Volume Box; nicht mit Codes kombinierbar). Strikt nur Laborforschung (RUO).',
        windowLabel: 'Endet 01.01. PT',
        ctaLabel: 'Purple Peptides 1-USD-BOGO oeffnen',
      },
    },
  },
];

export function promoText(promo: SeasonalPromo, lang: Lang): SeasonalPromoText {
  if (lang === 'de' && promo.copy.de) return promo.copy.de;
  return promo.copy.en;
}

export function isPromoExpiredAtBuild(promo: SeasonalPromo, nowMs = Date.now()): boolean {
  return nowMs > Date.parse(promo.endsAt);
}

export function isPromoActiveAtBuild(promo: SeasonalPromo, nowMs = Date.now()): boolean {
  return nowMs >= Date.parse(promo.startsAt) && nowMs <= Date.parse(promo.endsAt);
}

export function getScheduledPromos(
  scope: SeasonalPromo['scopes'][number],
  lang: Lang,
  slug?: string,
  nowMs = Date.now(),
): SeasonalPromo[] {
  return SEASONAL_PROMOS.filter((p) => {
    if (isPromoExpiredAtBuild(p, nowMs)) return false;
    if (!p.scopes.includes(scope)) return false;
    if (p.langOnly && p.langOnly !== lang) return false;
    if (slug && p.slug !== slug) return false;
    return true;
  });
}
