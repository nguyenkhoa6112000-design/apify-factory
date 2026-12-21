# Workday, Greenhouse, Ashby, Lever, Workable & Multi-ATS Jobs API (v2.1)

![Workday & Multi-ATS Pure-HTTP Architecture — 750 Live Boards, 41MB RAM, $1/1k](https://nguyenkhoa6112000-design.github.io/apify-factory/ph/gallery-3-architecture.png)

Extract **71,900+ live job openings & 8,300+ explicit salary bands** across **750 pre-verified company career boards** on **7 major ATS platforms — Workday (Fortune 500), Greenhouse, Ashby, Lever, SmartRecruiters, Workable, and Recruitee** — OR pass any Workday portal URL (`myworkdayjobs.com`) or raw company domains (`stripe.com`, `openai.com`, `canva.com`, `bunq.com`) to **auto-detect their ATS automatically**.

**$1.00 per 1,000 jobs (50% cheaper than $2/1k scrapers, 80% cheaper than browser scrapers)** · **$0 Actor Start fee** · **Apify free $5/mo tier = 5,000 live jobs** · **Pure HTTP JSON (41–110 MB RAM, 3–15s runs)** · **Stateful `onlyNewJobs` delta monitoring**

> **Test real output free (zero signup):** Browse **4,388 Live Remote Tech & AI Jobs with Verified Published Salaries** (232 companies, median `$217k`, instant CSV export) powered by this Actor: **[Open Live Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/)**

## Why Teams Switch From Playwright Job Scrapers to Pure HTTP

| Metric | Typical Browser / Playwright Scraper | **Workday & Multi-ATS API v2.1 (This Actor)** |
|---|---|---|
| **Cost per 1,000 jobs** | `$2.00 – $10.00 / 1k` + proxy bills | **`$1.00 / 1k`** (`$0.70/1k` Business, `$0` start fee) |
| **Memory & Speed (15 Fortune 500 Workday boards)** | `1,500–2,000 MB RAM`, 60–180s | **`41.3 MB RAM`**, **`15 seconds`** (`15/15` pass) |
| **Residential Proxies Needed?** | Usually required | **Zero proxies** (direct public ATS JSON endpoints) |
| **Domain Auto-Detect (`companyDomains`)** | Manual ATS slug lookup | **Built-in** (`stripe.com`, `linear.app`, `canva.com`) |
| **Zero-Duplicate Daily Alerts (`onlyNewJobs`)** | DIY database required | **Built-in Apify KV Store diffing** |
| **Claude Desktop / Cursor MCP Speed** | Often times out | **3–15s** (native `mcp.apify.com` ready) |

## Connect to Claude Desktop or Cursor in 30 Seconds (Apify MCP)

Paste 5 lines into `claude_desktop_config.json` or `.cursor/mcp.json` to let your AI agent query 750 live job boards & Fortune 500 Workday openings directly:

```json
{
  "mcpServers": {
    "apify-jobs": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/multi-ats-jobs-aggregator-api"
    }
  }
}
```

## What's Included in v2.1

- **Fortune 500 Workday Pure-HTTP (`wday/cxs` JSON — Zero Browser):** Includes **15 live-verified Fortune 500 Workday boards** (`NVIDIA, Salesforce, Capital One, Wells Fargo, Boeing, Fidelity, Intel, Nike, Broadcom, Pfizer, PayPal, Mastercard, BlackRock, Snap, Sony` — **12,600+ enterprise roles**) plus support for any custom `myworkdayjobs.com` / `myworkdaysite.com` portal URL.
- **7 ATS Platforms Unified (`750` Verified Boards · `71,900+` Live Jobs):** Workday (`15`), Greenhouse (`131`), Ashby (`488`), Lever (`71`), SmartRecruiters (`28`), Recruitee (`15`), and Workable (`2`).
- **Auto-Detect ATS From Company Domains (`companyDomains`):** Pass raw domains from Clay, HubSpot, or Google Sheets — automatically detects the ATS across all 7 platforms.
- **Stateful Incremental Monitoring (`onlyNewJobs` + Apify KV Store):** Scheduled daily/hourly runs emit **only net-new postings** with zero duplicate Slack/CRM alerts.

## Ready-to-Run Input Examples

### 1. Fortune 500 Workday Jobs (NVIDIA, Salesforce, Capital One, Boeing, Intel, PayPal...)
```json
{
  "companyPreset": "fortune-500-workday",
  "searchQuery": "Engineer, AI",
  "maxItems": 150
}
```
👉 [Inspect real live run output (145 jobs, 41.3 MB RAM, 15s)](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api/examples/fortune-500-workday-jobs-1-1k-nvidia-salesforce-boeing)

### 2. Custom Workday Portal URLs
```json
{
  "companyPreset": "custom",
  "workdayCompanies": [
    "https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite",
    "https://salesforce.wd12.myworkdayjobs.com/External_Career_Site",
    "https://capitalone.wd12.myworkdayjobs.com/Capital_One"
  ],
  "maxItems": 200
}
```

### 3. Auto-Detect ATS From Target Company Domains (Clay / n8n / B2B Outbound)
```json
{
  "companyPreset": "custom",
  "companyDomains": ["stripe.com", "linear.app", "palantir.com", "canva.com", "bunq.com"],
  "onlyNewJobs": true,
  "stateStoreName": "daily-account-signals",
  "maxItems": 100
}
```

### 4. Remote Tech & AI Roles With Verified Published Salaries (319 Salary Boards)
```json
{
  "companyPreset": "salary-transparent",
  "remoteOnly": true,
  "hasSalaryOnly": true,
  "sortBy": "newest",
  "maxItems": 500
}
```

## Single-ATS Ultra-Low-Cost Scrapers (128 MB RAM)
Need just one ATS at an even lower rate?
- **SmartRecruiters Enterprise Jobs (`$0.50 / 1k` — lowest on Store):** [SmartRecruiters Jobs API Scraper](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper)
- **Greenhouse (`$0.75 / 1k`):** [Greenhouse Jobs API Scraper](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper)
- **Lever (`$0.75 / 1k`):** [Lever Jobs API Scraper](https://apify.com/fastdata-studio/lever-jobs-api-scraper)
- **Ashby AI Startups & Salaries (`$0.90 / 1k`):** [Ashby Jobs & Salaries API Scraper](https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper)

## Free Open-Source Resources
- **Live Remote Salary Explorer + Daily CSV:** [nguyenkhoa6112000-design.github.io/apify-factory](https://nguyenkhoa6112000-design.github.io/apify-factory/)
- **25-Node AI Hiring-Signal n8n Workflow & Source Repo:** [github.com/nguyenkhoa6112000-design/apify-factory](https://github.com/nguyenkhoa6112000-design/apify-factory)
