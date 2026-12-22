# Lever Jobs API Scraper — $0.75 / 1,000 Jobs (Pure HTTP JSON)

Extract real-time job openings, teams, salary bands, commitments, workplace types, and descriptions from any Lever career board (**Palantir, Veeva, Zoox, Coupa, Spotify, Netflix-ecosystem & any custom company**) via Lever's official public JSON API.

**$0.75 per 1,000 jobs** · **$0 Actor Start fee** · **Zero headless browser / proxy overhead** · **128 MB RAM** · **Claude / Cursor MCP & n8n ready**

> **Free live sample:** Browse **4,300+ live Remote Tech & AI roles with verified salaries** (auto-updated daily + free CSV + free 25-node n8n workflow): [Remote Tech & AI Salaries Live Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/)

## Why Use This Actor?

- **Lowest Pure-HTTP Pricing ($0.75 / 1k):** Apify's free `$5/mo` credit pulls **6,600+ live Lever jobs** with zero proxy spend or start fees.
- **Accepts Slugs or Full URLs:** Pass company slugs (e.g. `palantir`, `veeva`) or paste full `jobs.lever.co/...` URLs.
- **Built-In Verified Directory:** Leave `companies` empty to scan a live, verified list of flagship Lever boards automatically.
- **Powerful Filtering:** Filter by `keywords`, `excludeKeywords`, `locations`, `departments`, `remoteOnly`, and `postedWithinDays`.
- **Need 7 ATS Platforms (incl. Fortune 500 Workday) + Domain Auto-Detect + `onlyNewJobs` Diff?** Check out our [Workday, Greenhouse, Ashby, Lever, SmartRecruiters & Multi-ATS Jobs API (750 boards, $1/1k)](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api).

## Connect to Claude Desktop / Cursor via Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "lever-jobs-api": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/lever-jobs-api-scraper"
    }
  }
}
```

## Input Example

```json
{
  "companies": ["palantir", "veeva", "zoox", "coupa"],
  "keywords": ["engineer", "ai"],
  "remoteOnly": false,
  "postedWithinDays": 14,
  "maxItems": 100
}
```

## Output Example

```json
{
  "ats": "lever",
  "companySlug": "palantir",
  "companyName": "palantir",
  "jobId": "8f29c14a-5b7e-4a91-81ab-9c742b0f31e2",
  "title": "Forward Deployed Software Engineer",
  "department": "Engineering",
  "team": "Platform",
  "location": "New York, NY",
  "country": "United States",
  "workplaceType": "hybrid",
  "employmentType": "Full-time",
  "compensation": "$180,000 - $240,000 USD",
  "publishedAt": "2026-12-18T14:22:00.000Z",
  "updatedAt": "2026-12-18T14:22:00.000Z",
  "jobUrl": "https://jobs.lever.co/palantir/8f29c14a-5b7e-4a91-81ab-9c742b0f31e2",
  "applyUrl": "https://jobs.lever.co/palantir/8f29c14a-5b7e-4a91-81ab-9c742b0f31e2/apply",
  "descriptionText": null,
  "scrapedAt": "2026-12-20T04:00:00.000Z"
}
```

## Use with AI Agents & Automation

- **n8n / Make / Clay:** Schedule daily runs with `postedWithinDays: 1` to stream fresh hiring signals into Slack, Airtable, or your CRM (free 25-node n8n template available on our [GitHub Pages site](https://nguyenkhoa6112000-design.github.io/apify-factory/)).
- **Single-ATS Specialist Pricing:** [SmartRecruiters ($0.50/1k)](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper) · [Greenhouse ($0.75/1k)](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper) · [Lever ($0.75/1k)](https://apify.com/fastdata-studio/lever-jobs-api-scraper) · [Ashby ($0.90/1k)](https://apify.com/fastdata-studio/ashby-jobs-api-scraper) · [7-ATS Workday + Multi-ATS ($1.00/1k)](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api).

## Data Ethics & Scope

This Actor collects strictly **publicly listed job postings** exposed via official public Lever job board endpoints. It never accesses private accounts or personal candidate data.
