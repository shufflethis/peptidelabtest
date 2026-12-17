# SEO Changelog

## 2026-12-18 (autopilot, GSC period 2026-11-18 to 2026-12-15)

Scope: EN only. es/fr/it rows ignored (301-redirected since 2026-12-17). No cooldown URLs listed.

### 1. EN compound price pages: "for sale" intent (`src/i18n/en.json`)
- Trigger: MOTS-c "for sale / buy online / purchase" cluster, about 130 impressions at position 55-62 on /prices/mots-c/.
- `pc.title`: new first candidate "{c} for Sale: Price per mg at {n} Shops ({year})". Longest render is 58 chars (Thymosin Alpha-1). Old titles kept as fallbacks.
- `pc.h1`, `pc.wtbH` (H2), `pc.fq1` / `pc.fa1` (visible FAQ and FAQPage schema) now carry "for sale" / "buy online".
- RUO framing kept ("for research", "audited shops"). No health or dosing text.
- Fix: the where-to-buy H2 on /compounds/* and /calculator/* rendered a literal "{n}" (78 pages). Shop count is now passed in `Compound.astro` and `CalcCompound.astro`.

### 2. Home FAQ: lab-report queries (`src/i18n/en.json`, `home.faqs`)
- Trigger: "peptide lab reports" (17 impr, pos 48.7), "best website to see third party testing peptides" (pos 16.7), "how to find a peptide lab report".
- Two new answer-first FAQ entries. The numbers come from placeholders ({reports}, {portal}, {withReports}, {shops}); none are written by hand.
- Homepage title is unchanged.

### Checks
- Build OK (530 pages). rel="sponsored" count unchanged (3025). No en or em dashes in the diff.
- Not touched: data files (batches, vendors, labs, affiliates, priceIndexHistory), api/, package.json, de.json.

### Skipped
- "how much to get peptides tested" and the Limitless Trustpilot query: answering them would need numbers we do not have.
