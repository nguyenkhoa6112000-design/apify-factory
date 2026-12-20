# FastData Studio — High-Speed HTTP Apify Actors (Zero Browser Overhead)

Lightweight, production-grade **Apify Store Actors** built on **Node.js 22 direct HTTP/JSON/DNS APIs** — zero Playwright/Puppeteer overhead, 128–512 MB RAM, MCP-ready schemas, and Pay-Per-Event (PPE) pricing up to **6× lower** than browser-based scrapers.

> **Free Live Dataset & Explorer (Featured on [Product Hunt](https://www.producthunt.com/posts/remote-ai-tech-salaries)):** Browse **4,388 Live Remote Tech & AI Jobs With Published Salaries** (232 companies, median `$216.5k`, searchable web UI + instant CSV download) powered by Multi-ATS v2.1: **[Open Live Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/)**

## Live on Apify Store

| Actor | Highlights | Pricing (PPE) | Run on Apify |
|---|---|---|---|
| **Workday, Greenhouse, Ashby, Lever, Workable & Multi-ATS API (v2.1)** | **750 live-verified boards (71,900+ jobs, 8,300+ salaries)** across **7 ATS** (incl. Fortune 500 **Workday**: NVIDIA, Salesforce, Capital One, Boeing, Intel...) + **Domain Auto-Detect** + stateful `onlyNewJobs` KV diff | `$1.00 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api) |
| **SmartRecruiters Jobs API Scraper** | Global enterprise boards (Bosch, Canva, Wise, ServiceNow, LVMH...) — **lowest enterprise rate on Store** | `$0.50 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper) |
| **Greenhouse Jobs API Scraper** | 50 pre-verified boards (Stripe, Anthropic, Databricks, Figma, Vercel...) or custom slugs, clean JSON | `$0.75 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper) |
| **Lever Jobs API Scraper** | Direct Lever postings JSON API with team, location, workplace & salary range fields | `$0.75 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/lever-jobs-api-scraper) |
| **Ashby Jobs & Salaries API Scraper** | 48 pre-verified AI & startup boards (OpenAI, Perplexity, Cognition, Harvey, Linear, n8n...) with explicit salary bands | `$0.90 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper) |

## Use With Claude, Cursor & AI Agents (MCP)
All 5 Actors run on pure HTTP JSON (41–128 MB RAM, 3–15s) and work out-of-the-box via **Apify MCP Server (`https://mcp.apify.com`)** with zero browser timeouts — pass `companyDomains` (e.g. `["stripe.com", "openai.com", "canva.com"]`) or `companyPreset: "fortune-500-workday"` directly from Claude Desktop, Cursor, Windsurf, or n8n AI Agents.

## Free Automation Templates & Lead Magnets
- **Interactive Remote Tech & AI Salary Explorer + CSV (`docs/`):** Free static web app & CSV dataset ready on GitHub Pages.
- **n8n Zero-Duplicate Daily Hiring-Signal Workflow:** [`growth/n8n-multi-ats-hiring-signals.json`](growth/n8n-multi-ats-hiring-signals.json) — import directly into n8n to monitor **735 tech/AI companies** every morning with `onlyNewJobs: true` and alert Slack, Telegram, or Google Sheets.

## Full Monorepo Inventory (18 Actors)
- `shared/`: Shared HTTP/DNS/ATS/AI adapters (`runtime.mjs`, `http.mjs`, `ats-directory.mjs`, 14 adapters).
- `actors/`: 18 standalone Apify Actors (ATS Jobs, Prediction Markets, Luma Events, Substack, Y Combinator, Remote Jobs, Web-to-Markdown AI Reader, Website Contact Extractor, Bulk Email Deliverability Verifier, Google News, Shopify Products, Podcast Directory).
- `docs/`: Free static Remote Tech & AI Salary Jobs Explorer + CSV (GitHub Pages ready).
- `scripts/sync-shared.mjs`: Sync shared modules into every Actor (`npm run sync`).
- `scripts/smoke-test.mjs`: Live end-to-end verification of all Actors (`npm run test:live`).
- `scripts/generate-icons.mjs`: Pure-Node `256×256` PNG brand icon generator (`assets/icons/`).

## Local Development & Verification
```bash
npm run sync       # sync shared/ adapters into all 18 actors
npm run test:live  # live smoke test against real public endpoints
```
