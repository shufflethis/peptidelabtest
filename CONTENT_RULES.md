# Content Rules – peptidelabtest.org (PeptideLabIndex)

Binding for ALL new and edited content (human or AI-written). Partner rules come from
affiliate approvals/terms; breaking them = commission forfeited or account closed.
Check this file before writing or publishing anything. When in doubt: leave it out.

## 1. Hard rules (all vendors)

1. Research Use Only (RUO). Every product is a laboratory reagent. Never imply human or animal use.
2. NO dosing: no doses, mcg/mg per person, frequencies, cycles, protocols, "stacks" for people,
   injection sites, syringe/IU instructions, "how to use/take".
3. NO health/medical claims: no healing, treatment, cure, prevention, weight/fat loss, muscle growth,
   anti-aging, recovery, libido, sleep, cognition benefits. Not even "studies suggest it may help…".
4. NO presenting products as approved drugs or alternatives to prescription drugs
   (no "semaglutide alternative", "cheaper than Ozempic", etc.).
5. Facts only about vendors: lab results, COA verification, fill weight, price per mg, shipping,
   legal entity. Weaknesses may be stated, but strictly factual and sourced (lab report, portal link, date).
6. Affiliate disclosure on every page with partner links; all partner links rel="sponsored nofollow".
7a. Vendors whose terms ban coupon/code pages get `codeOnlyOnVendorPage: true` in src/data/affiliates.ts
   (code shown only on /vendors/<slug>/, hidden on /discount-codes/, cards, compound pages).
7. Only codes the vendor actually issued to us (see src/data/affiliates.ts / code-register.csv).
   No invented discounts, no "up to X%" beyond what is issued, no fake urgency/limited-time claims.
8. No own discount promotions or deal campaigns with a vendor's code without the vendor's written OK.
9. No paid ads (Google/Meta) on vendor brand names; no vendor names in our domains or URL slugs
   like "<brand>-coupon".
10. Never invent lab values. Every measured number needs a verifiable source (lab portal key/PDF + date).
11. Use vendor COAs/certificates only for factual presentation of that vendor's products.
12. No external link without our affiliate tracking (owner decision 2026-11-20). Non-partner vendors get no
    outbound button (cards link to our own review page instead); lab portals/sources are shown as plain text.

## 2. Vendor-specific rules

| Vendor | Extra rules |
|---|---|
| Avellon (LABINDEX, 20%) | RUO only; no human-use, dosing, health effects or medical treatment claims; no healing/misleading claims; no presentation as approved drugs; transparent ad labelling; own discount promos only with Avellon's approval. |
| CertaPeptides (AFF-LABINDEX) | RUO wording; follow program terms in dashboard. |
| Genesis (labindex15 / labindexwelcome30) | RUO wording; follow program terms in dashboard. |
| Arctic Lab Supply (VENDORS) | RUO wording; follow program terms in dashboard. |
| Peptides EU (AFF-45MPJVHZ, 20%, BTC payout) | No coupon/deal sites, no brand bidding, no self-referrals, RUO-only messaging -> code only on /vendors/peptides-eu/ (codeOnlyOnVendorPage). |
| GhostLabz Research (toplist, 30%) | GoAffPro operating agreement bans coupon websites and "reveal code" mechanics -> code only on /vendors/ghostlabz-research/ (codeOnlyOnVendorPage). |
| NextGen Peptides (ngpeptide.com only) | Dashboard-issued GoAffPro link and `megadiscount` (10% for readers) go only on its own /brands/nextgen-peptides/ page and translations. Label `ngpeptide.com` explicitly; do not attach this offer to the other similarly named domains, list it on /discount-codes/, or imply that the shop was audited. |
| Particle Peptides (applied) | Link only on a properly completed website with RUO disclaimers; no brand bidding, no cookie stuffing, no self-referrals. |
| Real Peptides (existing direct link; updated agreement unsigned as of 2026-12-08) | Link only, no code. The 2026-12-04 email requests a signed copy to complete setup. The attached agreement limits commission to the “first qualifying sale from each unique customer”, provides for a rolling Net 30 delay and makes commission terms confidential. Confirm what applies to the existing live link and attribution before making any new placements; don't publish the commission terms. RUO only, no human or animal use or health claims. |
| Modern Aminos (not joined) | Terms contain non-compete + non-disparagement (sec. 10/11) – do NOT publish their code until written carve-out. |
| Limitless Biotech / Limitless Life Nootropics (accepted 2026-11-25) | Courtney Price: “Please keep your promotions consistent with this research-only purpose.” On 2026-12-01 she supplied the personal Everflow link and wrote “Also, yes, you may place the link on the page”. This covers the existing English `/vendors/limitless-life-nootropics/` review only. No shared affiliate flag, placement on other routes or locales, or coupon/deal placement. Hold the reader code until it is explicitly approved for that review. |
| Forge Performance Co (account and code active; agreement not accepted as of 2026-12-08) | On 2026-11-30 Forge confirmed the personal link and active code. Its written agreement says it is “Effective on the date of the last signature below” and makes the commission rate confidential. Keep the link, code and public partner status off until both signatures and the placement are verified. Keep the editorial re-audit separate from approval and don't infer permission for coupon/deal pages. |
| PeptidProfi (active; written carve-out 2026-11-28) | [Affiliate agreement](https://peptidprofi.de/affiliate/vereinbarung) v2026-10-20.1: “Dein persönlicher Rabattcode und @peptidprofi stehen dauerhaft in deiner Profil-Bio. Fehlen sie, wird dein Partnerkonto deaktiviert oder gelöscht.” [Advertising guidelines](https://peptidprofi.de/affiliate/richtlinien) forbid “Preisvergleiche mit anderen Anbietern.” In its 2026-11-28 email, PeptidProfi expressly agreed to (1) permanent placement on its own editorial review instead of a social profile bio (“Das ist für uns vollkommen in Ordnung.”) and (2) factual, sourced side-by-side price-per-mg comparisons (“Auch damit sind wir einverstanden.”). Keep the code and referral link on PeptidProfi’s own editorial review; the email does not authorize coupon/deal pages. Clearly label advertisements; RUO only; no human effects or medical claims, ingestion, application, dosing or injection, before/after comparisons or bodily-use testimonials, misleading claims or self-referrals. |
| BioLongevity Labs (active; TellATribe portal verified 2026-12-10) | Store link `https://biolongevitylabs.com/r/gorden` (redirects to `/?ref=gorden`) and reader code `GORDEN`. Keep `codeOnlyOnVendorPage: true` until coupon-page rules are explicitly confirmed; omit unverified reader discount %; RUO only, no human-use or medical claims. |
| Molequa (active; dashboard verified 2026-12-10) | Store link `https://molequa.com/?promo=LABINDEX` and reader code `LABINDEX` (-15% off products, shipping excluded). Strict RUO wording: no dosing/administration guidance, no health/treatment claims, no comparisons with therapeutic medicines, no before/after photos, syringes or bodies. |
| Licensed Peptides (ID 77181; written draft OK 2026-11-20) | Referral link `https://licensedpeptides.com/ref/77181/` live after written approval from `service@licensedpeptides.com` (2026-11-20). Strict RUO only: zero human usage/efficiency or medical claims, approved brand materials only, no unauthorized discounts. Do not display a coupon code until created in `My Account > Affiliates > Profile > Create Coupon` and 5% discount is confirmed by email. |
| Helion Research (approved 2026-12-19; `LABINDEX`, 20%–30% lifetime) | Referral link `https://helionresearchusa.com/?ref=labindex` (30-day cookie) and reader code `LABINDEX` (20% off any order, no minimum; automatic BOGO applies on 2+ vials when it saves more, still attributed). Written OK received 2026-12-19 from `support@helionresearchusa.com` to list `LABINDEX` on both `/vendors/helion-research/` and `/discount-codes/`. Strict RUO wording only: purity, COAs, ILS verification, storage, price and shipping; no dosing/use guidance, no health/medical/performance/weight-loss claims, no before/after content; disclose commission; no paid ads on the Helion name. |
| Ameano/AMP, SwissChems, Glacier | Ban coupon/“verified code” pages and brand-keyword SEO – never list them on /discount-codes/. |

## 3. Fixed content (2026-11-19)

- Calculator rebuilt as pure lab stock-concentration tool (mg + mL -> mg/mL, COA override, two-compound vial).
  Removed: dose/aliquot input, U-100 syringe/IU outputs, syringe graphic, "withdrawals". Do NOT re-add.
- compounds.ts: removed "mcg per 1 IU tick"; categories renamed to neutral research classes
  (no "Repair & Recovery", "Longevity", "Nootropic").
- Nav, calculator page meta/FAQ, index CTA, legal text and public/llms.txt updated accordingly.
