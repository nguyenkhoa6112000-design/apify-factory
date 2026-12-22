# B2B Hiring Signals, Tech Stack & Multi-ATS Jobs API (v3.0 — TheirStack Alternative)

![Workday & Multi-ATS Pure-HTTP Architecture — 750 Live Boards, 41MB RAM, $1/1k](https://nguyenkhoa6112000-design.github.io/apify-factory/ph/gallery-3-architecture.png)

**Stop paying `$59–$499/mo` for TheirStack or burning Clay enrichment credits.** Turn **750+ live company career boards** across **7 ATS platforms (Workday Fortune 500, Greenhouse, Ashby, Lever, SmartRecruiters, Workable, Recruitee)** into **B2B Buying-Intent Scores (`0–100`)**, **70+ Detected Tech Stack Tools** (`Salesforce`, `HubSpot`, `Snowflake`, `Databricks`, `AWS`, `Kubernetes`, `Stripe`, `Gong`, `PyTorch`...), and **8,300+ explicit salary bands** — at **`$1.00 / 1,000 records` (`$0` start fee)**.

**`$1.00 / 1k` (`$0.70/1k` Business)** · **Apify free `$5/mo` tier = 5,000 records** · **Company Signal Mode (`outputMode: "companies"`)** · **Filter by Tech Stack (`techStackFilter`)** · **Pure HTTP JSON (Zero Playwright/Proxies)** · **Official MCP Registry + n8n Ready**

> **Free live B2B sample (zero signup):** Browse **4,300+ Live Remote Salaries + B2B Hiring Intent & Tech Stack Sample CSV** powered by this Actor: **[Open Live Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/)**

## Why GTM, Recruiting & Outbound Teams Choose v3.0 Over TheirStack & Browser Scrapers

| Capability | Typical ATS Scraper | TheirStack / Clay Credits | **This Actor v3.0 (Pure HTTP)** |
|---|---|---|---|
| **Pricing** | `$2 – $10 / 1k` + proxies | `$59 – $499 / month` | **`$1.00 / 1k`** (`$0` start fee, `$5` free tier) |
| **Tech Stack Detection (70+ tools from JDs)** | None (raw titles only) | Paid tier | **Built-in (`detectedTechStack` + `techStackFilter`)** |
| **Company Buying-Intent Score (`0–100`)** | None | Paid tier | **Built-in (`outputMode: "companies"`)** |
| **7 ATS Unified incl. Fortune 500 Workday** | 1–3 ATS | Aggregated (stale) | **750 live boards (direct official JSON)** |
| **Domain Auto-Detect (`companyDomains`)** | Manual slugs | Yes | **Built-in across all 7 ATS** |
| **Zero-Duplicate Daily Alerts (`onlyNewJobs`)** | DIY DB needed | Webhook plan | **Built-in Apify KV Store diffing** |

## What's New in v3.0 (Built for B2B Outbound, Clay, Recruiting & AI Agents)

- **70+ Tech Stack Detection (`detectedTechStack` & `techStackFilter`):** Automatically scans live job descriptions for CRM/GTM (`Salesforce`, `HubSpot`, `Marketo`, `Gong`, `Outreach`, `Segment`, `Zendesk`), Data (`Snowflake`, `Databricks`, `BigQuery`, `dbt`, `Airflow`, `Kafka`, `ClickHouse`), Cloud (`AWS`, `GCP`, `Azure`, `Kubernetes`, `Terraform`, `Datadog`), and AI (`PyTorch`, `LangChain`, `OpenAI`, `Anthropic`, `CUDA`, `vLLM`, `MCP`). Filter directly with `"techStackFilter": ["Snowflake", "Salesforce"]`.
- **Company Buying-Intent Mode (`outputMode: "companies"`):** Outputs **1 clean CRM/Clay-ready row per company** ranked by **`buyingIntentScore` (`0–100`)** — combining 14-day hiring velocity, Sales/GTM expansion, AI/Data team growth, salary transparency, and detected tech stack (`hiringSignalSummary`).
- **Role Function Classifier (`roleCategory`):** Tags every role cleanly (`AI / ML`, `Sales / GTM`, `Engineering`, `Data / Analytics`, `Security / IT`, `Marketing / Growth`, `Product / Design`, `Customer Success`, `Recruiting / HR`, `Finance / Ops`).
- **Fortune 500 Workday Pure-HTTP (`wday/cxs` JSON):** 15 live-verified Fortune 500 Workday boards (`NVIDIA, Salesforce, Capital One, Wells Fargo, Boeing, Fidelity, Intel, Nike, Broadcom, Pfizer, PayPal, Mastercard, BlackRock, Snap, Sony`) + any custom `myworkdayjobs.com` URL.
- **Official MCP Registry Verified (`io.github.nguyenkhoa6112000-design/workday-multi-ats-jobs-api`):** Connects to Claude Desktop or Cursor in 5 lines of JSON.

## Ready-to-Run B2B Playbooks (Copy & Paste Input)

### 1. Find High-Intent Companies Using Salesforce or Snowflake (TheirStack Alternative)
```json
{
  "outputMode": "companies",
  "companyPreset": "top-ai-tech",
  "techStackFilter": ["Snowflake", "Salesforce", "HubSpot"],
  "minBuyingIntentScore": 65,
  "maxItems": 50
}
```

### 2. Company-Level Hiring Velocity & Tech Stack Table (Clay / HubSpot / Recruiting)
```json
{
  "outputMode": "companies",
  "companyPreset": "fintech-saas",
  "maxItems": 100
}
```

### 3. Monitor Specific Target Accounts by Domain (Zero-Duplicate Daily Alerts)
```json
{
  "outputMode": "jobs",
  "companyPreset": "custom",
  "companyDomains": ["stripe.com", "linear.app", "palantir.com", "canva.com", "bunq.com"],
  "onlyNewJobs": true,
  "stateStoreName": "daily-account-signals",
  "maxItems": 100
}
```

### 4. Fortune 500 Workday Jobs (NVIDIA, Salesforce, Capital One, Boeing, Intel...)
```json
{
  "outputMode": "jobs",
  "companyPreset": "fortune-500-workday",
  "searchQuery": "Engineer, AI",
  "maxItems": 150
}
```
👉 [Inspect real live Workday run output (145 jobs, 41.3 MB RAM, 15s)](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api/examples/fortune-500-workday-jobs-1-1k-nvidia-salesforce-boeing)

## Connect to Claude Desktop or Cursor via Official Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "apify-jobs": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/multi-ats-jobs-aggregator-api"
    }
  }
}
```

## Single-ATS Ultra-Low-Cost Scrapers (128 MB RAM)
Need just one ATS at an even lower rate?
- **SmartRecruiters Enterprise Jobs (`$0.50 / 1k` — lowest on Store):** [SmartRecruiters Jobs API Scraper](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper)
- **Greenhouse (`$0.75 / 1k`):** [Greenhouse Jobs API Scraper](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper)
- **Lever (`$0.75 / 1k`):** [Lever Jobs API Scraper](https://apify.com/fastdata-studio/lever-jobs-api-scraper)
- **Ashby AI Startups & Salaries (`$0.90 / 1k`):** [Ashby Jobs & Salaries API Scraper](https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper)

## Free Open-Source Resources
- **Live B2B Tech Stack & Remote Salary Explorer + Daily CSV:** [nguyenkhoa6112000-design.github.io/apify-factory](https://nguyenkhoa6112000-design.github.io/apify-factory/)
- **25-Node AI Hiring-Signal n8n Workflow & Source Repo:** [github.com/nguyenkhoa6112000-design/apify-factory](https://github.com/nguyenkhoa6112000-design/apify-factory)
