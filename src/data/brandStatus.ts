/** Domain snapshots from the initial 21 November check, with later audits linked individually. */
export type DomainState = 'officialClosed' | 'successorClaim' | 'researcherGate' | 'shop' | 'accessGate' | 'forSale' | 'audited';
export interface BrandDomain { domain: string; state: DomainState; seen: string; affiliate?: true }
export interface BrandUpdateNotice {
  date: string;
  sender: string;
  quote: string;
  heading: Record<string, string>;
  body: Record<string, string>;
  altHeading: Record<string, string>;
  altIntro: Record<string, string>;
}
export interface BrandStatus {
  slug: string; name: string; status: 'closed' | 'gated' | 'unclear' | 'audited';
  checkedAt?: string;
  vendor?: string; domains: BrandDomain[]; sources: string[];
  updateNotice?: BrandUpdateNotice;
}
export const BRANDS: BrandStatus[] = [
  {
    slug: 'peptide-sciences', name: 'Peptide Sciences', status: 'closed',
    domains: [
      { domain: 'peptidesciences.com', state: 'officialClosed', seen: 'Peptide Sciences voluntarily discontinued all research-use-only product sales in March 2026. … has not authorized any third party to sell research-use-only products on its behalf, operate a replacement website, represent itself as a successor …' },
      { domain: 'realpeptidesciences.com', state: 'successorClaim', seen: 'Peptide Sciences is back up and running at realpeptidesciences.com' },
    ],
    sources: ['https://www.peptidesciences.com/', 'https://realpeptidesciences.com/peptide-sciences-shutdown-notice'],
  },
  {
    slug: 'amino-club', name: 'Amino Club', status: 'gated',
    checkedAt: '2026-12-28',
    domains: [
      { domain: 'aminoclub.com', state: 'researcherGate', seen: 'Researcher check before catalog; Dec 28, 2026 customer notice announced institutional lab email verification rollout over the coming weeks' },
      { domain: 'aminoclub.org', state: 'shop', seen: 'Homepage title "Home - Amino Club"' },
    ],
    sources: ['https://www.aminoclub.com/age-verify?return=%2F', 'https://aminoclub.org/'],
    updateNotice: {
      date: '2026-12-28',
      sender: 'Amino Club (241 Molnar Dr Suite 202, Elmwood Park, NJ 07407) — customer email, Dec 28, 2026',
      quote: "So we're changing how we verify buyers. The aim: every purchase comes from a legitimate buyer at an accredited lab. These changes will roll out over the next couple of weeks. They include verifying your account with an institutional email. We can't promise that Amino Club will keep operating the way it does today.",
      heading: {
        en: 'December 28, 2026 Compliance Update: Institutional Email Verification',
        de: 'Compliance-Update vom 28. Dezember 2026: Institutionelle E-Mail-Prüfung',
        es: 'Actualización de cumplimiento del 28 de diciembre de 2026: verificación por correo institucional',
        fr: 'Mise à jour conformité du 28 décembre 2026 : vérification par e-mail institutionnel',
        it: 'Aggiornamento conformità del 28 dicembre 2026: verifica tramite email istituzionale',
      },
      body: {
        en: 'In a customer notice sent on December 28, 2026, Amino Club stated that regulatory uncertainty and misuse of research-use-only materials led the company to restrict buyer verification to accredited laboratories using institutional email addresses over the coming weeks, noting it cannot promise it will keep operating the way it does today.',
        de: 'In einer Kundenmitteilung vom 28. Dezember 2026 gab Amino Club bekannt, die Käuferprüfung in den kommenden Wochen auf akkreditierte Labore mit institutioneller E-Mail-Adresse umzustellen. Das Unternehmen teilte zudem mit, nicht garantieren zu können, wie bisher weiterzubetreiben.',
        es: 'En un aviso enviado el 28 de diciembre de 2026, Amino Club anunció que en las próximas semanas limitará las compras a laboratorios acreditados mediante verificación con correo electrónico institucional, añadiendo que no puede garantizar que seguirá operando como hasta ahora.',
        fr: 'Dans un message envoyé le 28 décembre 2026, Amino Club a annoncé restreindre dans les prochaines semaines la vérification des acheteurs aux laboratoires accrédités disposant d’une adresse e-mail institutionnelle, en précisant ne pas pouvoir garantir la poursuite de ses opérations sous leur forme actuelle.',
        it: 'In un avviso ai clienti del 28 dicembre 2026, Amino Club ha annunciato che nelle prossime settimane limiterà gli acquisti a laboratori accreditati tramite verifica con email istituzionale, aggiungendo di non poter garantire che continuerà a operare come oggi.',
      },
      altHeading: {
        en: 'Audited US Alternatives With Independently Verified COAs',
        de: 'Geprüfte US-Alternativen mit unabhängig verifizierten COAs',
        es: 'Alternativas auditadas en EE. UU. con COAs verificados de forma independiente',
        fr: 'Alternatives américaines auditées avec COA vérifiés indépendamment',
        it: 'Alternative USA verificate con COA controllati in modo indipendente',
      },
      altIntro: {
        en: 'If you are comparing active US research suppliers with public pricing and lab-domain-verified COAs, these top-scoring audited US partner vendors have open catalogs and verified third-party reports:',
        de: 'Wenn du aktive US-Forschungsanbieter mit öffentlichen Preisen und direkt auf Labordomains verifizierten COAs vergleichst, bieten diese bestbewerteten US-Partner offene Kataloge und geprüfte Laborberichte:',
        es: 'Si comparas proveedores activos en EE. UU. con precios públicos y COAs verificados directamente en los portales de laboratorio, estos socios estadounidenses mejor puntuados ofrecen catálogos abiertos:',
        fr: 'Si vous comparez des fournisseurs américains actifs avec prix publics et COA vérifiés directement sur les portails des laboratoires, voici nos partenaires américains les mieux notés :',
        it: 'Se stai confrontando fornitori USA attivi con prezzi pubblici e COA verificati direttamente sui portali dei laboratori, questi partner statunitensi offrono cataloghi aperti e certificati verificati:',
      },
    },
  },
  {
    slug: 'primal-peptides', name: 'Primal Peptides', status: 'audited', vendor: 'primal-peptides',
    domains: [
      { domain: 'primalpeptides.nl', state: 'audited', seen: 'Audit of the Dutch storefront only; no relationship to the other listed domains established.' },
      { domain: 'primalpeptides.net', state: 'shop', seen: 'About page: "Primal Peptides was founded with a simple mission …"' },
      { domain: 'theprimalpeptides.com', state: 'shop', seen: 'Homepage: "At Primal Peptides, we are committed to providing high-quality research peptides …"' },
      { domain: 'primal-peptide.com', state: 'shop', seen: 'Homepage title "Primal Peptides – Structured Research Standards"' },
      { domain: 'primalpeptides.org', state: 'accessGate', seen: 'Redirects to a "Research Access" page before the shop' },
      { domain: 'primalpeptides.com', state: 'forSale', seen: 'Parked page: "The domain name primalpeptides.com is for sale"' },
    ],
    sources: ['https://primalpeptides.nl', 'https://primalpeptides.net/about-us', 'https://theprimalpeptides.com', 'https://primal-peptide.com/', 'https://primalpeptides.org/', 'https://primalpeptides.com'],
  },
  {
    slug: 'nextgen-peptides', name: 'NextGen Peptides', status: 'unclear',
    domains: [
      { domain: 'nxtgenpep.com', state: 'shop', seen: 'Homepage title "NextGen Peptides"' },
      { domain: 'ngpeptide.com', state: 'shop', seen: 'Homepage title "NextGen Peptides | Buy Research Peptides Online | NGPeptide"', affiliate: true },
      { domain: 'nextgen-peptides.net', state: 'shop', seen: 'Homepage title "NextGen Peptides | Research Catalog"' },
    ],
    sources: ['https://nxtgenpep.com/', 'https://www.ngpeptide.com/', 'https://www.nextgen-peptides.net/'],
  },
  {
    slug: 'limitless-biotech', name: 'Limitless Biotech', status: 'audited', vendor: 'limitless-life-nootropics',
    domains: [{ domain: 'limitlesslifenootropics.com', state: 'audited', seen: 'Audited shop (Limitless Life Nootropics, brand Limitless Biotech)' }],
    sources: [],
  },
];
export const brandBySlug = (s: string) => BRANDS.find((b) => b.slug === s);
