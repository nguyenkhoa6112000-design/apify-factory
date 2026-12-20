# Workday, Greenhouse, Ashby, Lever, Workable & Multi-ATS Jobs API (v2.1)

Search **71,900+ live job openings & 8,300+ explicit salary bands** across **750 pre-verified company career boards** on **7 major ATS platforms — Workday (Fortune 500), Greenhouse, Ashby, Lever, SmartRecruiters, Workable, and Recruitee** — OR pass any Workday portal URL (`myworkdayjobs.com`) or company domains (`stripe.com`, `linear.app`, `canva.com`, `bunq.com`) to **auto-detect their ATS automatically**.

**$1.00 per 1,000 jobs (50% cheaper than $2/1k competitors)** · **No Actor Start fee** · **No login / no proxy** · **Pure HTTP JSON API (512 MB RAM)** · **Stateful `onlyNewJobs` delta monitoring**

> **Try live data free first:** Browse our live daily-refreshed explorer of **4,388 Remote Tech & AI Jobs with Verified Published Salaries** (232 companies, median `$217k`, instant CSV export, zero signup): [Remote Tech & AI Salaries Live Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/)

## What's New in v2.1

- **Workday ATS Support (Pure HTTP `wday/cxs` JSON — Zero Browser!):** Scrape Fortune 500 Workday career sites directly (`https://*.myworkdayjobs.com/...` & `https://*.myworkdaysite.com/recruiting/...`) including **15 live-verified Fortune 500 Workday boards** (`NVIDIA, Salesforce, Capital One, Wells Fargo, Boeing, Fidelity, Intel, Nike, Broadcom, Pfizer, PayPal, Mastercard, BlackRock, Snap, Sony` — **12,600+ Fortune 500 roles**) or paste ANY custom Workday career URL!
- **7 ATS Platforms Unified (`750` Verified Boards · `71,900+` Live Jobs):** Workday (`15`), Greenhouse (`131`), Ashby (`488`), Lever (`71`), SmartRecruiters (`28`), Recruitee (`15`), and Workable (`2`).
- **New `$1.00 / 1,000` Flat PPE Rate:** Half the price of `$2/1k` multi-ATS scrapers and 33% cheaper than `$1.50/1k` standalone Workday scrapers — Apify's free `$5` monthly tier covers **5,000 live jobs**.
- **Auto-Detect ATS From Company Domains (`companyDomains`):** Pass raw domains (`stripe.com`, `linear.app`, `palantir.com`, `canva.com`, `bunq.com`) — automatically detects the ATS across all 7 platforms!
- **Stateful Incremental Monitoring (`onlyNewJobs` + Apify KV Store):** Scheduled daily/hourly runs output **only brand-new postings** with zero duplicates.

## Input Examples

### 1. Fortune 500 Workday Jobs (NVIDIA, Salesforce, Capital One, Boeing, Intel, PayPal...)
```json
{
  "companyPreset": "fortune-500-workday",
  "searchQuery": "Engineer, AI",
  "maxItems": 150
}
```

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

### 3. Auto-Detect ATS From Target Company Domains (Clay / n8n / Outbound)
```json
{
  "companyPreset": "custom",
  "companyDomains": ["stripe.com", "linear.app", "palantir.com", "canva.com", "bunq.com"],
  "onlyNewJobs": true,
  "stateStoreName": "daily-account-signals",
  "maxItems": 100
}
```

### 4. All 750 Verified Boards — Remote Tech & AI Roles With Salaries
```json
{
  "companyPreset": "salary-transparent",
  "remoteOnly": true,
  "hasSalaryOnly": true,
  "sortBy": "newest",
  "maxItems": 500
}
```

## Single-ATS Ultra-Low-Cost Scrapers
- **SmartRecruiters Enterprise Jobs (`$0.50 / 1k`):** [SmartRecruiters Jobs API Scraper](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper)
- **Greenhouse (`$0.75 / 1k`):** [Greenhouse Jobs API Scraper](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper)
- **Lever (`$0.75 / 1k`):** [Lever Jobs API Scraper](https://apify.com/fastdata-studio/lever-jobs-api-scraper)
- **Ashby AI Startups & Salaries (`$0.90 / 1k`):** [Ashby Jobs & Salaries API Scraper](https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper)
