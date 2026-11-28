# Larder & Lane Market: Spark test site

A fictional online grocery and market store built to test **Spark** (the Helllo.ai website chat
and voice assistant) and website AI assistants in general. It covers crawling, RAG over pages and
uploaded docs, guided navigation, product search and carousels, page awareness, forms, voice,
handover and robustness.

- React 18 + react-router only (Vite to build). All data is hardcoded, so there's no backend.
- 15 pages plus a 404 page, 147 products, 8 recipes, 6 stores, ~40 FAQs, 8 policy pages and 186 URLs in the sitemap.
- It builds to static files (~2.4 MB) that deploy to any static host.

## Run

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # writes dist/ (prebuild generates the sitemap and the /api JSON)
npm run preview      # http://localhost:4173, serving the built site
```

Set `SITE_URL` when you build for a real host, so the sitemap and API use absolute URLs:
`SITE_URL=https://your-host.example npm run build`

## Deploy
Upload `dist/` to any static host. The SPA fallbacks are already included:
- **Netlify:** `public/_redirects`
- **Vercel:** `vercel.json`
- **GitHub Pages:** `public/404.html`, plus the restore script in `index.html`
- **Cloudflare Pages:** handles the fallback automatically

Spark's crawler and domain allowlist need a public URL. For a quick public URL from your machine, use
`npx vite preview --host` behind a tunnel such as `cloudflared tunnel --url http://localhost:4173`.

## Connect Spark
1. Edit `public/spark-config.js`: set `scriptUrl`, `agentId`, `embedKey`, `title` and `enabled: true`.
   The loader (`public/spark-loader.js`) injects the widget on every page.
2. Add `?spark=off` to any URL to load the page without the widget. Use this to compare page behaviour and performance with and without it.
3. Onboard the site in the crm-ai dashboard (crawl), then upload everything in `docs/` except
   `EXPECTED_ANSWERS.md` and `README.md` to the knowledge base (see `docs/README.md`).
4. **Product carousel:** `/api/products.json` (the full catalogue) and `/api/search-index.json` can be
   registered as a custom REST tool. A static host can't filter by query, so the tool returns the
   whole catalogue. For real query filtering you'd need a small serverless function.

## Test with
- **`docs/EXPECTED_ANSWERS.md`:** the answer key, with 110+ questions and expected answers and sources, grouped by
  feature. It covers site RAG, doc-only facts, OCR, traps, unanswerable questions, navigation targets,
  product search, actions Spark can't do yet, multilingual questions and Lab crawl probes.
- **`/lab`:** 20 edge-case fixtures: lazy, delayed and hidden content, an iframe, shadow DOM, a modal, infinite
  scroll, a launcher collision, prompt injection, a planted contradiction, multilingual text, long-content
  chunking, a forms zoo, a dynamic price, console noise, perf stress, route changes and downloads.
- `../spark_test_checklist.html`, the feature-by-feature test log.

**Test account:** `demo@larderlane.test` / `Spark@123`.
**Orders to track:** `LL-10021` to `LL-10025` (demo email) and `LL-20001` (`guest@example.test`).
Deep link example: `/track-order?id=LL-10022&email=demo@larderlane.test`.
**Promo codes:** `FRESH10`, `WELCOME100`, `FREESHIP`, `MEMBERS15` (login), `EXPIRED20` (expired).
**Test card:** 4242 4242 4242 4242.

## Ground truth
`SPEC.md` §4 holds the canonical facts. The pages, `src/data/` and `docs/` all agree with it except
for two deliberate traps: the archived 2023 returns PDF and the ₹499 flash notice on `/lab`.
Some facts appear **only** in the uploaded docs (listed in `docs/EXPECTED_ANSWERS.md` §B and §X).
Keep them off the site, or they stop proving that ingestion worked.

## Layout
`src/data/` holds the data, `src/lib/` the helpers (promo, delivery, search), `src/state/` the contexts (localStorage),
`src/components/` the components, `src/pages/` the pages and `scripts/` the generators (API, sitemap, docs). `FOUNDATION.md` has the developer API
reference.
