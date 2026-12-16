# FastData Studio — High-Speed HTTP Apify Actors (256 MB RAM, Zero Browser Overhead)

Lightweight, production-grade **Apify Store Actors** built on **Node.js 22 direct HTTP/JSON/DNS APIs** — zero Playwright/Puppeteer overhead, 256 MB RAM, MCP-ready schemas, and Pay-Per-Event (PPE) pricing up to **6× lower** than browser-based scrapers.

## Live on Apify Store

| Actor | Highlights | Pricing (PPE) | Run on Apify |
|---|---|---|---|
| **Multi-ATS Jobs Aggregator API** | Search **28,000+ live jobs & salaries** across **123 pre-verified boards** (Greenhouse, Ashby, Lever, SmartRecruiters) by keyword, remote, salary, or `postedWithinDays` | `$2.00 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api) |
| **Greenhouse Jobs API Scraper** | 50 pre-verified boards (Stripe, Anthropic, Databricks, Figma, Vercel...) or custom slugs, clean JSON | `$1.50 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper) |
| **Ashby Jobs & Compensation API Scraper** | 48 pre-verified AI & startup boards (OpenAI, Perplexity, Cognition, Linear, n8n...) with salary bands | `$1.50 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper) |
| **Lever Jobs API Scraper** | Direct Lever postings JSON API with team, location, workplace & salary range fields | `$1.50 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/lever-jobs-api-scraper) |
| **SmartRecruiters Jobs API Scraper** | 15 global enterprise boards (Canva, Wise, ServiceNow, Bosch, LVMH...) or custom company IDs | `$1.50 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper) |

## Free Automation Templates
- **n8n Daily Hiring-Signal Workflow:** [`growth/n8n-multi-ats-hiring-signals.json`](growth/n8n-multi-ats-hiring-signals.json) — import directly into n8n to monitor 123 tech/AI companies every morning and send alerts to Slack, Telegram, or Google Sheets.

## Full Monorepo Inventory (18 Actors)
- `shared/`: Shared HTTP/DNS/ATS/AI adapters (`runtime.mjs`, `http.mjs`, 14 adapters).
- `actors/`: 18 standalone Apify Actors (ATS Jobs, Prediction Markets, Luma Events, Substack, Y Combinator, Remote Jobs, Web-to-Markdown AI Reader, Website Contact Extractor, Bulk Email Deliverability Verifier, Google News, Shopify Products, Podcast Directory).
- `scripts/sync-shared.mjs`: Sync shared modules into every Actor (`npm run sync`).
- `scripts/smoke-test.mjs`: Live end-to-end verification of all Actors (`npm run test:live`).
- `scripts/generate-icons.mjs`: Pure-Node `256×256` PNG brand icon generator (`assets/icons/`).

## Local Development & Verification
```bash
npm run sync       # sync shared/ adapters into all 18 actors
npm run test:live  # live smoke test against real public endpoints
```
