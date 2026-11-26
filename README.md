# Laptop finder (Egypt): data pipeline

Collects laptop listings from Egyptian online stores that expose them openly, cleans and merges them, and stores one price row per listing per day.

- `pipeline.py`: per-store collector. Shopify `products.json`, WooCommerce Store API, otherwise sitemap + JSON-LD. Respects robots.txt for crawled pages, identifies itself as a bot, rate limited. No anti-bot bypass; blocked stores are skipped.
- `build.py`: cleaning (spec parsing from EN/AR titles), condition classification with a recorded basis, model merging, SQLite build.
- `export.py`: writes `data/listings.csv.gz` and `data/prices/YYYY-MM-DD.csv.gz` (the price history).
- `score.py`: transparent points-based ranking.
- `.github/workflows/daily.yml`: runs daily on GitHub Actions (free).

Stores: see `domains_known.txt`, `domains_discovered.txt`. Blocked/unreachable stores are reported in `out/stores_v2.json` after each run.
