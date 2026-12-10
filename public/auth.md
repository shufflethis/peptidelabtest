# Machine Authentication & Access Policy — peptidelabtest.org (PeptideLabIndex)

> PeptideLabIndex exposes public, read-only audit, price-comparison, and COA-lookup endpoints for AI agents, MCP clients, WebMCP browsers, and developer tooling without requiring API keys or OAuth tokens.

Last reviewed: 2026-12-10.

## 1. Unauthenticated Public Read-Only Endpoints (No API Key Required)

All machine-readable capabilities below are open to anonymous HTTPS clients with no `Authorization` header:

- **Remote MCP Server (`POST https://www.peptidelabtest.org/api/mcp`)** — Streamable HTTP transport (JSON-RPC 2.0, `protocolVersion: 2025-03-26`). All tools are read-only (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`):
  - `search_vendors`: filter audited EU and US research-use-only peptide suppliers by region, name, score, or partner status.
  - `compare_compound_prices`: compare recorded single-vial prices and price per mg (USD and EUR kept separate).
  - `lookup_coa`: search opened and lab-portal-verified Certificate of Analysis (COA) reports.
  - `get_vendor_audit`: retrieve a vendor's full desk-audit breakdown, subscores, COA stats, and strengths/weaknesses.
- **Public REST Search API (`GET https://www.peptidelabtest.org/api/search`)** — documented in [OpenAPI 3.1](https://www.peptidelabtest.org/openapi.json). No bearer token required.
- **Static JSON & CSV Datasets** — public GET under CC BY 4.0:
  - [`/data/agent-index.json`](https://www.peptidelabtest.org/data/agent-index.json)
  - [`/data/peptide-shop-audit-2026.json`](https://www.peptidelabtest.org/data/peptide-shop-audit-2026.json)
  - [`/data/peptide-shop-audit-2026.csv`](https://www.peptidelabtest.org/data/peptide-shop-audit-2026.csv)
- **Browser WebMCP Tools** — registered automatically via `document.modelContext.registerTool` / `navigator.modelContext.registerTool` on every page (`/webmcp.js`) and declared on the HTML search form (`toolname="lookup_coa"`).
- **Markdown Content Negotiation** — send `Accept: text/markdown` to any HTML page URL on `www.peptidelabtest.org` to receive synchronized Markdown (`Vary: Accept`).

## 2. Discovery Documents

- MCP Server Card: `https://www.peptidelabtest.org/.well-known/mcp.json`
- A2A Agent Card: `https://www.peptidelabtest.org/.well-known/agent-card.json` (alias `/.well-known/agent.json`)
- WebMCP Manifest: `https://www.peptidelabtest.org/.well-known/webmcp.json` (alias `/.well-known/webmcp`)
- API Catalog (RFC 9727): `https://www.peptidelabtest.org/.well-known/api-catalog`
- OpenAPI 3.1 Spec: `https://www.peptidelabtest.org/openapi.json`
- LLM Index: `https://www.peptidelabtest.org/llms.txt`

## 3. Scope, Caching & Rate Expectations

- All endpoints are strictly **read-only**; there are no write, checkout, account-creation, or payment mutations.
- Responses are edge-cached (`Cache-Control: public, s-maxage=300`) and intended for fair automated use.
- For bulk licensing or editorial corrections, contact `partners@peptidelabtest.org` or see `https://www.peptidelabtest.org/contact/`.
- Research use only (RUO). Affiliate links are disclosed; commission never influences audit scores.
