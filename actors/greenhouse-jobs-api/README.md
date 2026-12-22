# Greenhouse Jobs API Scraper — $0.75 / 1,000 Jobs (Pure HTTP JSON)

Extract live job postings from any Greenhouse career board (**Stripe, Anthropic, Databricks, Cloudflare, Coinbase, Figma, Scale AI & any custom board**) via Greenhouse's official public JSON API — with keyword, location, department, remote & recency filters.

**$0.75 per 1,000 jobs** · **$0 Actor Start fee** · **Zero headless browser / proxy overhead** · **128 MB RAM** · **Claude / Cursor MCP & n8n ready**

> **Free live sample:** Browse **4,300+ live Remote Tech & AI roles with verified salaries** (auto-updated daily + free CSV + free 25-node n8n workflow): [Remote Tech & AI Salaries Live Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/)

## Why Use This Actor?

- **Lowest Pure-HTTP Pricing ($0.75 / 1k):** Apify's free `$5/mo` credit pulls **6,600+ live Greenhouse jobs** with zero proxy spend or start fees.
- **Accepts Slugs or Full URLs:** Pass company board tokens (e.g. `stripe`, `anthropic`) or paste full `boards.greenhouse.io/...` / `job-boards.greenhouse.io/...` URLs.
- **Built-In Verified Directory:** Leave `companies` empty to scan a live, verified list of flagship tech & AI companies immediately.
- **Powerful Filtering:** Filter by `keywords`, `excludeKeywords`, `locations`, `departments`, `remoteOnly`, and `postedWithinDays`.
- **Need 7 ATS Platforms (incl. Fortune 500 Workday) + Domain Auto-Detect + `onlyNewJobs` Diff?** Check out our [Workday, Greenhouse, Ashby, Lever, SmartRecruiters & Multi-ATS Jobs API (750 boards, $1/1k)](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api).

## Connect to Claude Desktop / Cursor via Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "greenhouse-jobs-api": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/greenhouse-jobs-api-scraper"
    }
  }
}
```

## Input Example

```json
{
  "companies": ["stripe", "anthropic", "databricks", "cloudflare"],
  "keywords": ["engineer", "ai"],
  "remoteOnly": false,
  "postedWithinDays": 14,
  "maxItems": 100
}
```

## Output Example

```json
{
  "ats": "greenhouse",
  "companySlug": "stripe",
  "companyName": "stripe",
  "jobId": "6391842",
  "title": "Senior Software Engineer, Payments Infrastructure",
  "department": "Engineering",
  "team": "Platform",
  "location": "San Francisco, CA / Remote",
  "country": "United States",
  "workplaceType": "remote",
  "employmentType": "FullTime",
  "compensation": null,
  "publishedAt": "2026-12-18T14:22:00.000Z",
  "updatedAt": "2026-12-18T14:22:00.000Z",
  "jobUrl": "https://boards.greenhouse.io/stripe/jobs/6391842",
  "applyUrl": "https://boards.greenhouse.io/stripe/jobs/6391842#app",
  "descriptionText": null,
  "scrapedAt": "2026-12-20T04:00:00.000Z"
}
```

## Use with AI Agents & Automation

- **n8n / Make / Clay:** Schedule daily runs with `postedWithinDays: 1` to stream fresh hiring signals into Slack, Airtable, or your CRM (free 25-node n8n template available on our [GitHub Pages site](https://nguyenkhoa6112000-design.github.io/apify-factory/)).
- **Single-ATS Specialist Pricing:** [SmartRecruiters ($0.50/1k)](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper) · [Greenhouse ($0.75/1k)](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper) · [Lever ($0.75/1k)](https://apify.com/fastdata-studio/lever-jobs-api-scraper) · [Ashby ($0.90/1k)](https://apify.com/fastdata-studio/ashby-jobs-api-scraper) · [7-ATS Workday + Multi-ATS ($1.00/1k)](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api).

## Data Ethics & Scope

This Actor collects strictly **publicly listed job postings** exposed via official public Greenhouse job board endpoints. It never accesses private accounts or personal candidate data.
