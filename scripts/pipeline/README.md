# Data pipeline — Saudi local-equity funds

Produces `public/data/funds.json` (the dataset the SPA consumes) from the Saudi
Exchange site. The schema is defined once in `src/types/fund.ts` and validated
at runtime by `lib/schema.ts` (zod).

The MVP uses **Chrome DevTools MCP + Claude Code** for extraction (interactive,
on a small sample). Every stage writes a discrete artifact under `data/` so the
manual transcription step can later be swapped for an automated Claude-API call
with no change to the surrounding stages or the app.

## Prerequisites
- Chrome DevTools MCP connected, with an authenticated `saudiexchange.sa` session
  open (the fact-sheet PDFs are session-gated — anonymous fetch returns 403).

## Stages

1. **Scrape listing** — run `SCRAPE_LISTING` (from `lib/browser-snippets.ts`) via
   `mcp__chrome-devtools__evaluate_script` on the Mutual Funds page. It pre-applies
   Asset Class = Equity + Exposure = Local and returns ~137 rows. Save the JSON to
   `data/listing.raw.json`. (Optionally run once per locale and merge EN names.)
   Then: `npx tsx scripts/pipeline/01-normalize-listing.ts` → `data/funds.identity.json`.

2. **Discover details** — for each fund, navigate to its detail page and run
   `DISCOVER_DETAIL` to capture `internalId` + the latest EN/AR fact-sheet URLs.
   Record into `data/manifest.json` (keyed by listingCode).

3. **Download PDFs** — for the sample funds, run `DOWNLOAD_PDF(url)` (in-browser
   `fetch` with credentials → base64), save the result JSON, then
   `npx tsx scripts/pipeline/03-save-pdf.ts <result.json> <listingCode>_<asOf>_en.pdf`.
   The script verifies the `%PDF` header so a 403 HTML page is never saved as a PDF.

4. **Extract** — Claude Code uses the **Read** tool on each downloaded PDF (Read
   renders PDF pages for vision) and transcribes into the schema, writing
   `data/extracted/{listingCode}.json` (extended fields only: performance,
   holdings, allocations, fundSize, source). Read the `_ar.pdf` to fill Arabic
   holding names. Keep an audit note in `data/transcripts/{listingCode}.md`.

5. **Build index** — `npm run pipeline:build-index` merges identity + extracted
   records, validates everything with zod, and writes `public/data/funds.json`.
   With no artifacts present it instead validates the existing shipped dataset
   (handy for checking the seed) and runs a holdings-weight sanity check.

## Future automated extraction (drop-in)
Replace stage 4 with a call to `claude-opus-4-8` using a PDF `document` content
block + `output_config.format` set to the JSON Schema derived from
`lib/schema.ts`, run over the Batches API. Stages 1–3, the schema, and the app
are unchanged.
