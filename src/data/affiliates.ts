/**
 * CENTRAL AFFILIATE & PROMO CODE CONFIGURATION - PeptideLabIndex.com
 * ------------------------------------------------------------------
 * Edit ONLY this file whenever a vendor approves your affiliate account
 * or activates your custom discount code (default target code: LABINDEX).
 *
 * TIP FOR APPLYING TO VENDORS:
 * - Keep `PREVIEW_UNVERIFIED_CODES = true` while previewing locally so you see
 *   the full coupon UI and post-discount $/mg calculations.
 * - Flip `PREVIEW_UNVERIFIED_CODES = false` right before submitting affiliate
 *   applications if you want unconfirmed codes hidden until each shop approves
 *   your `LABINDEX` coupon; then set `isApproved: true` vendor-by-vendor!
 */

export const SITE_BRAND = {
  name: 'PeptideLabIndex',
  domain: 'peptidelabtest.org',
  url: 'https://www.peptidelabtest.org',
  masterCode: 'LABINDEX',
  contactEmail: 'partners@peptidelabtest.org',
  telegramUrl: 'https://t.me/peptidelabindex',
  updatedLabel: 'November 2026',
};

export const PREVIEW_UNVERIFIED_CODES = false;

export interface VendorAffiliateConfig {
  slug: string;
  baseUrl: string;
  /** Paste your approved affiliate tracking link here */
  affiliateUrl: string;
  /** Set to true once your tracking link / coupon is live with this vendor */
  isApproved: boolean;
  /** Has an affiliate program at all? False = pure editorial / contrast review */
  hasProgram: boolean;
  network: 'In-House' | 'Awin' | 'Coupon-Only' | 'None';
  signupUrl?: string;
  promoCode?: string;
  discountPercent?: number;
  discountNote?: string;
  /** Vendor terms ban codes on coupon/code-collection pages: show code only on the vendor's own page, not on /discount-codes/ (see CONTENT_RULES.md) */
  codeOnlyOnVendorPage?: boolean;
}

export const AFFILIATE_CONFIG: Record<string, VendorAffiliateConfig> = {
  'peptide-pro': {
    slug: 'peptide-pro',
    baseUrl: 'https://peptidepro.io/',
    // Applied 2026-11-19; pilot offered (10% + 10% code + $20 new-customer bonus). Not live until approved.
    affiliateUrl: 'https://peptidepro.io/',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://affiliates.peptidepro.io/create-account',
  },
  'licensed-peptides': {
    slug: 'licensed-peptides',
    baseUrl: 'https://licensedpeptides.com/',
    // Approved 2026-11-19 (ID 77181); written page-draft OK received 2026-11-20 from service@licensedpeptides.com
    // ("Yes, it looks like everything is good to go!"). Link live; add 5% coupon only after creating in dashboard & email confirmation.
    affiliateUrl: 'https://licensedpeptides.com/ref/77181/',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://licensedpeptides.com/affiliates/',
  },
  'certa-peptides': {
    slug: 'certa-peptides',
    baseUrl: 'https://certapeptides.com/',
    // Approved 2026-11-19 (welcome mail): code AFF-LABINDEX, 15% commission, 90-day cookie
    affiliateUrl: 'https://certapeptides.com/?ref=AFF-LABINDEX',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://certapeptides.com/affiliate',
    promoCode: 'AFF-LABINDEX',
    discountPercent: 10,
    discountNote: '10% OFF at checkout',
  },
  'particle-peptides': {
    slug: 'particle-peptides',
    baseUrl: 'https://particlepeptides.com/en/',
    affiliateUrl: 'https://particlepeptides.com/en/?refs=LABINDEX',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://particlepeptides.com/en/contact-us',
    promoCode: 'LABINDEX',
    discountPercent: 15,
    discountNote: '15% OFF EU catalog',
  },
  'real-peptides': {
    slug: 'real-peptides',
    // Real shop domain is realpeptides.co (realpeptides.com is parked)
    baseUrl: 'https://www.realpeptides.co/',
    // Approved 2026-11-19 (affiliate #877): 25% of product value, 30-day attribution, link only (no code).
    affiliateUrl: 'https://www.realpeptides.co/ref/peptidelabtest',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://www.realpeptides.co/affiliate-registration/',
  },
  'avellon-peptides': {
    slug: 'avellon-peptides',
    baseUrl: 'https://avellon-peptides.com/',
    // Approved 2026-11-19 by email: code LABINDEX (10% off), 20% net commission, 30-day cookie.
    // Rules: RUO only, no human-use/dosing/health claims, no own discount promos without approval.
    affiliateUrl: 'https://avellon-peptides.com/?aff=LABINDEX',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://avellon-peptides.com/affiliate-bereich/',
    promoCode: 'LABINDEX',
    discountPercent: 10,
    discountNote: '10% OFF all vials',
  },
  'arctic-lab-supply': {
    slug: 'arctic-lab-supply',
    baseUrl: 'https://arcticlabsupply.com/',
    // Approved 2026-11-19: code VENDORS (auto-assigned), 30% lifetime commission
    affiliateUrl: 'https://arcticlabsupply.com/?ref=VENDORS',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://arcticlabsupply.com/partners/join/',
    promoCode: 'VENDORS',
    discountPercent: 20,
    discountNote: '20% OFF at checkout',
  },
  'limitless-life-nootropics': {
    slug: 'limitless-life-nootropics',
    baseUrl: 'https://www.limitlesslifenootropics.com/',
    // Approved 2026-11-25 (15% commission). Personal Everflow link received 2026-12-01 and approved in writing
    // for the English /vendors/limitless-life-nootropics/ review ONLY (rendered via reviewLinkOffer in Vendor.astro).
    // Keep isApproved: false and hold LABINDEX until Courtney confirms code placement in writing.
    affiliateUrl: 'https://www.limitlesslifenootropics.com/?_ef_transaction_id=&oid=1&affid=11048',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://limitlessbiotech.everflowclient.io/',
    promoCode: 'LABINDEX',
    discountPercent: 15,
    discountNote: '15% OFF eligible items',
    codeOnlyOnVendorPage: true,
  },
  'forge-performance-co': {
    slug: 'forge-performance-co',
    baseUrl: 'https://forgeperformanceco.com/',
    // Confirmed live 2026-12-26 by email (info@forgeperformanceco.com, active since Nov 29, 2026):
    // link https://www.forgeperformanceco.com/ref/55/, reader code LABINDEX (10% off), commission on every order.
    affiliateUrl: 'https://www.forgeperformanceco.com/ref/55/',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    promoCode: 'LABINDEX',
    discountPercent: 10,
    discountNote: '10% OFF at checkout',
    codeOnlyOnVendorPage: true,
  },
  'onyx-peptides': {
    slug: 'onyx-peptides',
    baseUrl: 'https://onyxpeptides.com/',
    affiliateUrl: 'https://onyxpeptides.com/go/peptidelabindex',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://onyxpeptides.com/affiliate/',
    promoCode: 'LABINDEX10',
    discountPercent: 10,
    discountNote: '10% OFF EU orders',
  },
  'peptidprofi': {
    slug: 'peptidprofi',
    baseUrl: 'https://peptidprofi.de/',
    // Confirmed active 2026-12-28 by partner email (hello@peptidprofi.de): ref=LABINDEX + code LABINDEX (10% off),
    // full-cart commission, stacks with Jan 1-4 New Year free-peptide tiers.
    affiliateUrl: 'https://peptidprofi.de/?ref=LABINDEX',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://peptidprofi.de/affiliate',
    promoCode: 'LABINDEX',
    discountPercent: 10,
    discountNote: '10% OFF EU/DE orders',
    codeOnlyOnVendorPage: false,
  },
  'purified-peptide': {
    slug: 'purified-peptide',
    baseUrl: 'https://purifiedpeptide.com/',
    // Replace YOUR_AWIN_PUB_ID once approved on Awin Merchant ID 129215
    affiliateUrl: 'https://purifiedpeptide.com/',
    isApproved: false,
    hasProgram: true,
    network: 'Awin',
    signupUrl: 'https://ui.awin.com/merchant-profile/129215',
  },
  'genesis-peptides': {
    slug: 'genesis-peptides',
    baseUrl: 'https://genesispeptides.com/',
    // Approved 2026-11-19: affiliate #55, codes labindex15 (15%) + labindexwelcome30 (30% first order)
    affiliateUrl: 'https://genesispeptides.com/ref/55/',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://genesispeptides.com/partners',
    promoCode: 'LABINDEX15',
    discountPercent: 15,
    discountNote: '15% OFF (excl. sale items) · new customers: LABINDEXWELCOME30 = 30% OFF first order',
  },
  'ghostlabz-research': {
    slug: 'ghostlabz-research',
    baseUrl: 'https://ghostlabzresearch.com/',
    // Approved 2026-11-19 (GoAffPro): ref/code 'toplist' (assigned by vendor), 15% off, 30% commission.
    // GoAffPro operating agreement bans coupon websites -> code only on vendor page.
    affiliateUrl: 'https://ghostlabzresearch.com/?ref=toplist',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://ghostlabzresearch.goaffpro.com/',
    promoCode: 'toplist',
    discountPercent: 15,
    discountNote: '15% OFF at checkout',
    codeOnlyOnVendorPage: true,
  },
  'peptides-eu': {
    slug: 'peptides-eu',
    baseUrl: 'https://www.peptides-eu.net/',
    // Approved 2026-11-19 (self-serve): AFF-45MPJVHZ, new customers 10% off via link, 20% commission, BTC payout from EUR 250.
    // Terms: no coupon/deal sites, no brand bidding, RUO-only -> code only on vendor page.
    affiliateUrl: 'https://www.peptides-eu.net/?aff=AFF-45MPJVHZ',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://www.peptides-eu.net/affiliate-program',
    promoCode: 'AFF-45MPJVHZ',
    discountPercent: 10,
    discountNote: '10% OFF first order (new customers)',
    codeOnlyOnVendorPage: true,
  },
  'source-research': {
    slug: 'source-research',
    baseUrl: 'https://sourceresearch.io/',
    affiliateUrl: 'https://sourceresearch.io/',
    isApproved: false,
    hasProgram: true,
    network: 'Coupon-Only',
    promoCode: 'LABINDEX',
    discountPercent: 20,
    discountNote: '20% OFF non-sale items',
  },
  'cenexa-labs': {
    slug: 'cenexa-labs',
    baseUrl: 'https://cenexalabs.com/',
    affiliateUrl: 'https://cenexalabs.com/',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://cenexalabs.com/contact/',
    promoCode: 'LABINDEX',
    discountPercent: 20,
    discountNote: '20% OFF research catalog',
  },
  'nextself-labs': {
    slug: 'nextself-labs',
    baseUrl: 'https://nextselflabs.com/',
    affiliateUrl: 'https://nextselflabs.com/',
    isApproved: false,
    hasProgram: true,
    network: 'Coupon-Only',
    signupUrl: 'https://nextselflabs.com/contact/',
    promoCode: 'LABINDEX',
    discountPercent: 25,
    discountNote: '25% OFF catalog',
  },
  'penguin-peptides': {
    slug: 'penguin-peptides',
    baseUrl: 'https://penguinpeptides.com/',
    // Applied 2026-11-24, pending approval. No link or code until approved.
    affiliateUrl: 'https://penguinpeptides.com/',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://penguinpeptides.com/affiliate-login/',
  },
  'nextgen-peptides': {
    slug: 'nextgen-peptides',
    baseUrl: 'https://www.ngpeptide.com/',
    // Owner supplied the dashboard-issued link and code on 2026-11-25; 10% commission.
    affiliateUrl: 'https://goaff.pro/molszu',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://partner.ngpeptide.com/',
    promoCode: 'megadiscount',
    discountPercent: 10,
    codeOnlyOnVendorPage: true,
  },
  // Non-affiliate editorial / contrast reviews (builds E-E-A-T & captures competitor search traffic)
  '24peptides': {
    slug: '24peptides',
    baseUrl: 'https://24peptides.com/',
    affiliateUrl: 'https://24peptides.com/',
    isApproved: false,
    hasProgram: false,
    network: 'None',
  },
  'ascension-peptides': {
    slug: 'ascension-peptides',
    baseUrl: 'https://ascensionpeptides.com/',
    // Dub Partners application submitted 2026-11-19
    affiliateUrl: 'https://ascensionpeptides.com/',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://partners.dub.co/ascension-peptides',
  },
  'core-peptides': {
    slug: 'core-peptides',
    baseUrl: 'https://corepeptides.com/',
    affiliateUrl: 'https://corepeptides.com/',
    isApproved: false,
    hasProgram: false,
    network: 'None',
  },
  'biolab-shop': {
    slug: 'biolab-shop',
    baseUrl: 'https://biolabshop.eu/',
    affiliateUrl: 'https://biolabshop.eu/',
    isApproved: false,
    hasProgram: false,
    network: 'None',
  },
  'peptid24': {
    slug: 'peptid24',
    baseUrl: 'https://peptid24.de/',
    affiliateUrl: 'https://peptid24.de/',
    isApproved: false,
    hasProgram: false,
    network: 'None',
  },
  'pen-peptide': {
    slug: 'pen-peptide',
    baseUrl: 'https://penpeptide.pl/',
    affiliateUrl: 'https://penpeptide.pl/',
    isApproved: false,
    hasProgram: false,
    network: 'None',
  },
  'nordic-peptides': {
    slug: 'nordic-peptides',
    baseUrl: 'https://nordicpeptides.is/',
    affiliateUrl: 'https://nordicpeptides.is/',
    isApproved: false,
    hasProgram: false,
    network: 'None',
  },
  'biolongevity-labs': {
    slug: 'biolongevity-labs',
    baseUrl: 'https://biolongevitylabs.com/',
    // Approved 2026-11-21 (HasOffers); migrated to TellATribe portal and verified 2026-12-10:
    // store link https://biolongevitylabs.com/r/gorden (307 -> /?ref=gorden), code GORDEN, 15%-40% tiers.
    // Reader discount % not explicitly published in portal; omit discountPercent and keep code on vendor page only.
    affiliateUrl: 'https://biolongevitylabs.com/r/gorden',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://bll.tellatribe.com/',
    promoCode: 'GORDEN',
    codeOnlyOnVendorPage: true,
  },
  'bluum-peptides': {
    slug: 'bluum-peptides',
    baseUrl: 'https://bluumpeptides.com/',
    // Verified 2026-12-10: custom Medusa partner portal (20% first / 10% reorders 12m, ACH $0 min,
    // explicitly allows editorial review/comparison sites; bans coupon/deal sites).
    // Applied 2026-12-10 on partners.bluumpeptides.com; followed up 2026-12-15, awaiting approval.
    affiliateUrl: 'https://bluumpeptides.com/',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://partners.bluumpeptides.com/signup',
    codeOnlyOnVendorPage: true,
  },
  'molequa': {
    slug: 'molequa',
    baseUrl: 'https://molequa.com/',
    // Activated & verified in dashboard 2026-12-10: link https://molequa.com/?promo=LABINDEX (HTTP 200) +
    // product deep links (?promo=LABINDEX verified HTTP 200), code LABINDEX (-15% off products, excl. shipping),
    // 15% Start / 18% Pro (25+) / 20% Elite (75+), SEPA payout from EUR 50. No coupon-site ban in terms/dashboard.
    affiliateUrl: 'https://molequa.com/?promo=LABINDEX',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://molequa.com/en/affiliate/',
    promoCode: 'LABINDEX',
    discountPercent: 15,
    discountNote: '15% OFF products (shipping excluded)',
    codeOnlyOnVendorPage: false,
  },
  'helion-research': {
    slug: 'helion-research',
    baseUrl: 'https://helionresearchusa.com/',
    // Approved 2026-12-19 by email (support@helionresearchusa.com): link https://helionresearchusa.com/?ref=labindex
    // (30-day cookie), code LABINDEX (20% off any order, no minimum; on 2+ vials automatic BOGO applies instead when
    // it saves more, still attributed), 20% lifetime commission (25% >$5k/mo, 30% >$15k/mo). Written OK granted to
    // list LABINDEX on both the Helion Research review page and /discount-codes/.
    affiliateUrl: 'https://helionresearchusa.com/?ref=labindex',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://helionresearchusa.com/partners.html',
    promoCode: 'LABINDEX',
    discountPercent: 20,
    discountNote: '20% OFF any order (or BOGO on 2+ vials)',
    codeOnlyOnVendorPage: false,
  },
  'white-label-labs': {
    slug: 'white-label-labs',
    baseUrl: 'https://getwll.com/',
    // Audited 2026-12-23 following inbound submission from research@getwll.com; no affiliate program confirmed yet.
    affiliateUrl: 'https://getwll.com/',
    isApproved: false,
    hasProgram: false,
    network: 'None',
  },
  'evervial': {
    slug: 'evervial',
    baseUrl: 'https://evervial.com/',
    // Approved 2026-12-26 by email (admin@evervial.com): link https://evervial.com/LABINDEX (90-day cookie,
    // auto-applies 15% off on price list and works in cart), compound deep links at /LABINDEX/<compound>,
    // 20% commission on paid vial spend ($17 per $100), paid 1st of month. Pre-launch: orders open Jan 31, 2027.
    affiliateUrl: 'https://evervial.com/LABINDEX',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    promoCode: 'LABINDEX',
    discountPercent: 15,
    discountNote: '15% OFF vial prices (orders open Jan 31, 2027)',
    codeOnlyOnVendorPage: false,
  },
  'proton-supply': {
    slug: 'proton-supply',
    baseUrl: 'https://protonsupply.com/',
    // Approved 2026-12-27 by email (hello@protonsupply.com): tracking link + code LABINDEX (25% off first order),
    // 10% commission on paid product total (excl. shipping), monthly email reporting.
    affiliateUrl: 'https://protonsupply.com/?utm_source=peptidelabindex&utm_medium=listing',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    promoCode: 'LABINDEX',
    discountPercent: 25,
    discountNote: '25% OFF first order',
    codeOnlyOnVendorPage: false,
  },
  'purity-forge-labs': {
    slug: 'purity-forge-labs',
    baseUrl: 'https://purityforgelabs.com/',
    // Approved 2026-12-28 (support@purityforgelabs.com): ?aff=15, code LABINDEX (10% off excl. Retatrutide/sale),
    // 15% commission (20% at 10+ monthly orders), 60-day cookie. HELD at isApproved: false because payouts are
    // strictly Zelle-only (no ACH, Wise, or PayPal). Flip to true only once non-Zelle payout or Verified Partner is active.
    affiliateUrl: 'https://purityforgelabs.com/?aff=15',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://purityforgelabs.com/affiliates/',
    promoCode: 'LABINDEX',
    discountPercent: 10,
    discountNote: '10% OFF eligible items (excl. Retatrutide & sale)',
    codeOnlyOnVendorPage: false,
  },
  'purple-peptides': {
    slug: 'purple-peptides',
    baseUrl: 'https://purplepeptides.net/',
    // Approved 2026-12-29 by Adam (admin@purplepeptides.net): use https://purplepeptides.net/p/LABINDEX (not the
    // duplicated labindexlabindex URL from the auto-welcome email), code LABINDEX (20% off first order),
    // 25% first-order commission + 10% repeat for 12 months, monthly PayPal payout (gordenwuebbe@gmail.com).
    affiliateUrl: 'https://purplepeptides.net/p/LABINDEX',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://purplepeptides.net/partner-program',
    promoCode: 'LABINDEX',
    discountPercent: 20,
    discountNote: '20% OFF first order',
    codeOnlyOnVendorPage: false,
  },
  'renuvia-labs': {
    slug: 'renuvia-labs',
    baseUrl: 'https://renuviaus.com/',
    // 2026-12-30: Andrew Moore approved 20% 12m + code LABINDEX, but portal requires W-9 + ACH-only payout. Declined by user; kept as free editorial listing.
    affiliateUrl: 'https://renuviaus.com/',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://renuviaus.com/affiliate',
    promoCode: 'LABINDEX',
    discountPercent: 10,
    discountNote: '10% OFF at checkout',
    codeOnlyOnVendorPage: false,
  },
  'oxygenlab': {
    slug: 'oxygenlab',
    baseUrl: 'https://www.oxygenlabus.com/',
    // Confirmed live 2027-01-02 by Nael (oxygenlab.hq@gmail.com): https://www.oxygenlabus.com/?ref=LABINDEX,
    // code LABINDEX (10% off first order), 12% commission, 30-day cookie, PayPal or Wise payout to Final Master LLC.
    affiliateUrl: 'https://www.oxygenlabus.com/?ref=LABINDEX',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://www.oxygenlabus.com/affiliate-program/',
    promoCode: 'LABINDEX',
    discountPercent: 10,
    discountNote: '10% OFF first order',
    codeOnlyOnVendorPage: false,
  },
  'tmpl': {
    slug: 'tmpl',
    baseUrl: 'https://tmpl.club/',
    // Inbound free editorial audit request 2026-12-30 (support@tmpl.club). Free editorial audit only per vendor.
    affiliateUrl: 'https://tmpl.club/',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://tmpl.club/',
  },
  'frontier-aminos': {
    slug: 'frontier-aminos',
    baseUrl: 'https://www.frontieraminos.com/',
    // Approved 2027-01-01 (admin@frontieraminos.com, Fritz Frontier): 10%-18% commission via GoAffPro, code LABINDEX (10% off), PayPal/Wise without W-9 confirmed.
    affiliateUrl: 'https://www.frontieraminos.com/?ref=kwzrjeun',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://partners.frontieraminos.com/create-account',
    promoCode: 'LABINDEX',
    discountPercent: 10,
    discountNote: '10% OFF all vials',
    codeOnlyOnVendorPage: false,
  },
  'hello-stacks': {
    slug: 'hello-stacks',
    baseUrl: 'https://hellostacks.com/',
    // Inbound audit & partner outreach 2027-01-01 (johnny@gethellostacks.com, Johnny Vu): 40% total split (e.g. 25% comm + 15% code).
    // Held at isApproved: false until non-W-9 PayPal/Wise payout and live tracking link/code are confirmed.
    affiliateUrl: 'https://hellostacks.com/',
    isApproved: false,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://hellostacks.com/affiliate-registration/',
  },
  'biolinx-labs': {
    slug: 'biolinx-labs',
    baseUrl: 'https://biolinxlabs.com/',
    // Confirmed active 2027-01-02 by Jakob Mesina (jakobmesina@gmail.com) & Biolinx Partner Team (iDevAffiliate aid=263):
    // 25% lifetime commission on orders + reorders, lifetime cookie, code LABINDEX = BOGO FREE (1 free vial of equal or lesser value per order),
    // approved in writing for both the Biolinx Labs review page and /discount-codes/.
    affiliateUrl: 'https://biolinxlabs.idevaffiliate.com/263.html',
    isApproved: true,
    hasProgram: true,
    network: 'In-House',
    signupUrl: 'https://biolinxlabs.com/pages/affiliate-program',
    promoCode: 'LABINDEX',
    discountNote: 'BOGO FREE (1 free vial of equal or lesser value per order)',
    codeOnlyOnVendorPage: false,
  },
};

export function resolveVendorLink(slug: string): {
  href: string;
  rel: string;
  promoCode?: string;
  discountPercent?: number;
  discountNote?: string;
  isSponsored: boolean;
  codeOnlyOnVendorPage?: boolean;
} {
  const cfg = AFFILIATE_CONFIG[slug];
  if (!cfg) {
    return { href: '/vendors/', rel: 'nofollow noopener', isSponsored: false };
  }
  const useAffiliate = cfg.hasProgram && (cfg.isApproved || PREVIEW_UNVERIFIED_CODES);
  const showCode = cfg.hasProgram && cfg.promoCode && (cfg.isApproved || PREVIEW_UNVERIFIED_CODES);
  return {
    href: cfg.isApproved ? cfg.affiliateUrl : cfg.baseUrl,
    rel: useAffiliate ? 'sponsored noopener noreferrer' : 'nofollow noopener noreferrer',
    promoCode: showCode ? cfg.promoCode : undefined,
    discountPercent: showCode ? cfg.discountPercent : undefined,
    discountNote: showCode ? cfg.discountNote : undefined,
    isSponsored: Boolean(useAffiliate),
    codeOnlyOnVendorPage: Boolean(cfg.codeOnlyOnVendorPage),
  };
}
