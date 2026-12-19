# Greenhouse, Ashby, Lever, Workable & Multi-ATS Jobs API (v2.0)

Search **59,000+ live job openings & 8,300+ explicit salary bands** across **735 pre-verified company career boards** on **6 major ATS platforms — Greenhouse, Ashby, Lever, SmartRecruiters, Workable, and Recruitee** — OR pass any list of company domains (`stripe.com`, `linear.app`, `bunq.com`) to **auto-detect their ATS automatically**.

**$2.00 per 1,000 jobs** · **No Actor Start fee** · **No login / no proxy** · **Pure HTTP JSON API (512 MB RAM)** · **Stateful `onlyNewJobs` delta monitoring**

> **Try live data free first:** Browse our live interactive database of **4,388 Remote Tech & AI Jobs with Verified Published Salaries** (232 companies, median `$216.5k`, searchable web UI + free CSV export) generated directly by this Actor: [Remote Tech & AI Salaries Live Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/)

## What's New in v2.0

- **6 ATS Platforms Unified:** Added **Workable** and **Recruitee** (including structured Recruitee salary bands) alongside **Greenhouse, Ashby, Lever, and SmartRecruiters**.
- **Auto-Detect ATS From Company Domains (`companyDomains`):** Stop manually hunting board slugs! Pass any domain or career page URL (e.g. `stripe.com`, `openai.com`, `https://www.anduril.com/careers`, `bunq.com`) — the Actor probes all 6 ATS APIs and scans career page redirects/embeds automatically, returning a full `autoDetectedDomains` map in `OUTPUT`.
- **735 Live-Verified Company Boards (59,000+ Live Jobs):** Expanded 6× from 123 to **735 verified active boards** (Greenhouse 131 · Ashby 488 · Lever 71 · SmartRecruiters 28 · Recruitee 15 · Workable 2), including **8,300+ jobs with explicit published salaries**.
- **Stateful Incremental Monitoring (`onlyNewJobs` + Apify KV Store):** Turn on `onlyNewJobs: true` for daily/hourly scheduled runs or n8n/Make workflows — previously seen job IDs are persisted automatically in a named Apify Key-Value Store (`stateStoreName`), so every run outputs **only brand-new postings** with zero duplicates and zero wasted PPE spend.

## Why Use Direct ATS JSON APIs?

| Feature | This Actor (`Multi-ATS v2.0`) | Typical Job Board Scrapers |
|---|---|---|
| Price per 1,000 jobs | **$2.00** (flat PPE, $0 start fee) | $5.00 – $15.00+ |
| Headless Browser / Proxy Cost | **$0** (Direct HTTP JSON APIs) | Heavy Playwright + residential proxy |
| 6 ATS Unified | Greenhouse, Ashby, Lever, SmartRecruiters, Workable, Recruitee | Often 1 site or fragile HTML |
| Auto-Detect From Domain | Built-in (`companyDomains`) | Manual ATS slug lookup |
| Built-in Verified Directory | **735 live boards (59,000+ jobs)** | Manual URLs required |
| Explicit Salary Filter | Built-in (`hasSalaryOnly`, 8,300+ roles) | Often missing |
| Stateful New-Jobs Diff | Built-in (`onlyNewJobs` KV Store) | Build your own dedup DB |
| AI Agent / MCP / n8n Ready | 1 clean normalized JSON schema | Mismatched per-site schemas |

## Built-in Company Presets (Zero Slugs Needed)

- **`top-ai-tech`** *(45 boards, 6 ATS, ~2.5s)*: OpenAI, Anthropic, Stripe, Databricks, Perplexity, Cognition, Harvey, Figma, Vercel, Cloudflare, Scale AI, Linear, Notion, Ramp, Supabase, Replit, n8n, Snowflake, ClickHouse, Palantir, Canva, Wise, Hugging Face, bunq, and more.
- **`all-verified-735`** *(735 boards, 59,000+ live jobs, 6 ATS)*: Full live-verified directory across Greenhouse (131), Ashby (488), Lever (71), SmartRecruiters (28), Recruitee (15), and Workable (2).
- **`salary-transparent`** *(319 boards, 8,300+ explicit salary listings)*: Every Ashby, Lever, and Recruitee board actively publishing compensation tiers — blazing fast for compensation benchmarking and salary job boards.
- **`ai-devtools`** *(96 boards)*: Frontier AI labs, inference clouds, vector DBs, robotics, and developer infrastructure startups.
- **`fintech-saas`** *(80 boards)*: Stripe, Brex, Ramp, Plaid, Airwallex, Coinbase, Rippling, Deel, Clay, Gong, Wise, bunq, and more.
- **`enterprise-global`** *(71 boards)*: Anduril, Waymo, Rocket Lab, Palantir, Bosch, SGS, Eurofins, Veolia, Red Bull, LVMH, ServiceNow, TransPerfect, and more.
- **`eu-scaleups`** *(47 boards)*: European & international scaleups across Recruitee, Workable, SmartRecruiters, Ashby, and Greenhouse.
- **`custom`**: Scan exclusively the `companyDomains` and/or custom ATS slugs you provide.

## Input Examples

### 1. Auto-Detect ATS From Target Account Domains (B2B Outbound / Clay / CRM)
```json
{
  "companyPreset": "custom",
  "companyDomains": [
    "stripe.com",
    "linear.app",
    "palantir.com",
    "canva.com",
    "bunq.com",
    "huggingface.co"
  ],
  "searchQuery": "Account Executive, Sales, AI Engineer",
  "maxItems": 100
}
```

### 2. Zero-Duplicate Daily Hiring Signals (`onlyNewJobs` Stateful KV Store)
```json
{
  "companyPreset": "all-verified-735",
  "searchQuery": "AI Engineer, Machine Learning, LLM",
  "excludeKeywords": ["Intern", "Internship"],
  "onlyNewJobs": true,
  "stateStoreName": "daily-ai-hiring-signals",
  "sortBy": "newest",
  "maxItems": 200
}
```

### 3. Remote Roles With Explicit Salaries Only
```json
{
  "companyPreset": "salary-transparent",
  "remoteOnly": true,
  "hasSalaryOnly": true,
  "sortBy": "newest",
  "maxItems": 500
}
```

### 4. Custom Multi-ATS Watchlist (Including Workable & Recruitee)
```json
{
  "companyPreset": "custom",
  "greenhouseCompanies": ["stripe", "anthropic"],
  "ashbyCompanies": ["openai", "linear", "n8n"],
  "leverCompanies": ["palantir"],
  "smartrecruitersCompanies": ["Canva", "Wise"],
  "workableCompanies": ["huggingface", "epignosis"],
  "recruiteeCompanies": ["bunq", "fastned"],
  "includeDescription": true,
  "maxItems": 200
}
```

## Standardized Output Schema

Every dataset item across all 6 ATS platforms shares the exact same clean JSON structure:

```json
{
  "ats": "ashby",
  "companySlug": "openai",
  "companyName": "openai",
  "jobId": "c1f8a9...",
  "title": "Software Engineer, Applied AI",
  "department": "Engineering",
  "team": "Applied AI",
  "location": "San Francisco",
  "country": "United States",
  "workplaceType": "hybrid",
  "employmentType": "FullTime",
  "compensation": "$245K – $385K • Offers Equity",
  "publishedAt": "2026-12-15T18:00:00.000Z",
  "updatedAt": "2026-12-15T18:00:00.000Z",
  "jobUrl": "https://jobs.ashbyhq.com/openai/...",
  "applyUrl": "https://jobs.ashbyhq.com/openai/.../application",
  "descriptionText": null,
  "scrapedAt": "2026-12-19T12:00:00.000Z"
}
```

## Need Only One ATS at Even Lower Cost?
- **SmartRecruiters Enterprise Jobs ($0.50 / 1k — lowest on Store):** [SmartRecruiters Jobs API Scraper](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper)
- **Greenhouse ($1.50 / 1k):** [Greenhouse Jobs API Scraper](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper)
- **Ashby AI Startups + Salaries ($0.90 / 1k):** [Ashby Jobs & Salaries API Scraper](https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper)
- **Lever ($1.50 / 1k):** [Lever Jobs API Scraper](https://apify.com/fastdata-studio/lever-jobs-api-scraper)
