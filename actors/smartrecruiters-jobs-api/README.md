# SmartRecruiters Enterprise Jobs API Scraper — $0.50 / 1,000 Jobs

Extract global enterprise job openings from SmartRecruiters career sites (**Bosch, Eurofins, Wise, Canva, ServiceNow, LVMH, Ubisoft, Western Digital, Thales & any custom company ID**) via official public JSON API.

**$0.50 per 1,000 jobs (lowest PPE rate on Apify Store)** · **No Actor Start fee** · **Zero headless browser overhead** · **128–256 MB RAM** · **MCP & n8n ready**

## Why Use This Actor?

- **Unbeatable $0.50 / 1k Pricing:** Pure HTTP JSON pagination means zero browser or residential proxy costs — $5 Apify free tier pulls up to **10,000 enterprise jobs**.
- **Accepts Slugs or Full URLs:** Pass company identifiers (e.g. `Wise`, `Canva`, `BoschGroup`, `ServiceNow`) or paste full `jobs.smartrecruiters.com/...` URLs.
- **Built-In Enterprise Directory:** Leave `companies` empty to scan 15 verified Fortune/global enterprise boards automatically.
- **Powerful Filtering:** Filter by keywords, excluded title terms, locations, departments, remote-only, and recency (`postedWithinDays`).
- **Need 7 ATS Platforms (incl. Fortune 500 Workday) + 750 Boards + Domain Auto-Detect?** Check out our [Workday, Greenhouse, Ashby, Lever, SmartRecruiters & Multi-ATS Jobs API (v2.1, $1/1k)](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api).

## Connect to Claude Desktop / Cursor via Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "smartrecruiters-jobs-api": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/smartrecruiters-jobs-api-scraper"
    }
  }
}
```

## Input Example

```json
{
  "companies": ["Wise", "Canva", "ServiceNow", "BoschGroup"],
  "keywords": ["engineer", "ai"],
  "remoteOnly": false,
  "maxItems": 200
}
```

## Output Example

```json
{
  "ats": "smartrecruiters",
  "companySlug": "Wise",
  "companyName": "Wise",
  "jobId": "744000012345678",
  "title": "Senior Software Engineer",
  "department": "Engineering",
  "team": "Financial Services",
  "location": "London, United Kingdom",
  "country": "GB",
  "workplaceType": "hybrid",
  "employmentType": "Full-time",
  "compensation": null,
  "publishedAt": "2026-12-15T14:22:00.000Z",
  "updatedAt": "2026-12-15T14:22:00.000Z",
  "jobUrl": "https://jobs.smartrecruiters.com/Wise/744000012345678",
  "applyUrl": "https://jobs.smartrecruiters.com/Wise/744000012345678",
  "descriptionText": null,
  "experienceLevel": "Mid-Senior level",
  "scrapedAt": "2026-12-19T04:00:00.000Z"
}
```

## Use with AI Agents (MCP) & Automation

- **Claude / Cursor / MCP:** Connect via Apify MCP Server (`https://mcp.apify.com`) and prompt your agent to search live SmartRecruiters roles.
- **n8n / Make / Zapier:** Schedule daily runs with `postedWithinDays: 1` to stream fresh enterprise openings into Slack, Airtable, or your CRM.

## Data Ethics & Scope

This Actor collects strictly **publicly listed job postings** exposed via public career board endpoints. It never accesses private accounts or personal candidate data.
