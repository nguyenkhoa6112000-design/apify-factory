# FastData Studio — High-Speed Pure-HTTP Apify Actors & Official MCP Servers

Lightweight, production-grade **Apify Store Actors** built on **Node.js 22 direct HTTP/JSON/DNS APIs** — zero Playwright/Puppeteer overhead, 128–512 MB RAM, Official MCP Registry + Glama Grade-A verified, and Pay-Per-Event (PPE) pricing up to **6× lower** than browser scrapers.

> **Free Live B2B & Salary Explorers (Auto-Updated Daily at 06:00 UTC, Zero Signup):**
> - **B2B Buying Intent & Tech Stack Signals (119 Live Companies + Clay CSV):** **[Open Signals Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/signals.html)**
> - **Remote Tech & AI Salaries Database (4,300+ Live Roles + CSV):** **[Open Salary Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/)**

## Live on Apify Store & Official MCP Registry

| Actor | Highlights | Pricing (PPE) | Run on Apify |
|---|---|---|---|
| **B2B Tech Stack, Hiring Signals & Multi-ATS API (v3.0 — TheirStack Alternative)** | **750 live boards (71,900+ jobs, 8,300+ salaries)** across **7 ATS** (incl. Fortune 500 **Workday**) + **70+ Tech Stack detector (`techStackFilter`)** + **Company Buying-Intent Score (`0–100`)** + Domain Auto-Detect + stateful `onlyNewJobs` diff | `$1.00 / 1,000 records` | [Run Actor](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api) |
| **SmartRecruiters Jobs API Scraper** | Global enterprise boards (Bosch, Canva, Wise, ServiceNow, LVMH...) — **lowest enterprise rate on Store** | `$0.50 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper) |
| **Greenhouse Jobs API Scraper** | 50 pre-verified boards (Stripe, Anthropic, Databricks, Figma, Vercel...) or custom slugs, clean JSON | `$0.75 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper) |
| **Lever Jobs API Scraper** | Direct Lever postings JSON API with team, location, workplace & salary range fields | `$0.75 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/lever-jobs-api-scraper) |
| **Ashby Jobs & Salaries API Scraper** | 48 pre-verified AI & startup boards (OpenAI, Perplexity, Cognition, Harvey, Linear, n8n...) with explicit salary bands | `$0.90 / 1,000 jobs` | [Run Actor](https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper) |

## Official MCP Registry & Glama Verified (Grade A · Healthy)
- **Official MCP Registry:** `io.github.nguyenkhoa6112000-design/workday-multi-ats-jobs-api` (`server.json` published via GitHub Actions OIDC)
- **Glama Connector (Healthy · OAuth · TDQS Grade A):** [View on Glama](https://glama.ai/mcp/connectors/io.github.nguyenkhoa6112000-design/workday-multi-ats-jobs-api)
- **5-Line Claude Desktop / Cursor MCP Config:**
```json
{
  "mcpServers": {
    "apify-jobs": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/multi-ats-jobs-aggregator-api"
    }
  }
}
```

## Full Monorepo Inventory (18 Pure-HTTP Actors)
- `shared/`: Shared HTTP/DNS/ATS/Tech-Stack/AI adapters (`runtime.mjs`, `http.mjs`, `b2b-signals.mjs`, `ats-directory.mjs`, 15 adapters).
- `actors/`: 18 standalone Apify Actors — including **Web-to-Markdown AI Reader**, **Website Contact Extractor**, **Bulk Email Deliverability Verifier**, **Shopify Store Products & Pricing**, **Y Combinator Companies & Jobs**, **Google News**, **Podcast Directory**, **Prediction Markets**, **Luma Events**, and **Substack**.
- `docs/`: Auto-refreshed daily static lead magnets (`index.html` + `signals.html` + CSV exports + 28-node n8n workflow JSON).
- `server.json` + `.github/workflows/publish-mcp-registry.yml`: Automated Official MCP Registry publishing via OIDC.

## Local Development & Verification
```bash
npm run sync       # sync shared/ adapters into all 18 actors
npm run test:live  # live smoke test against real public endpoints
```
