# Greenhouse Jobs API Scraper — Fast JSON Career Board Extractor

Extract live job postings from any Greenhouse career board (Stripe, Anthropic, Databricks, Cloudflare, Coinbase & more) via public JSON API with keyword, location, remote & date filters.

Built directly on Greenhouse's official public JSON job board endpoints — **zero headless browser overhead, ultra-fast 128 MB RAM runs, no proxy failures, and clean AI/MCP-ready JSON output**.

## Why Use This Actor?

- **Direct Public JSON API**: Fast, reliable, and lightweight compared to brittle browser scrapers.
- **Accepts Slugs or Full URLs**: Pass company slugs (e.g. `stripe`) or paste full Greenhouse career board URLs.
- **Built-In Curated Directory**: Leave `companies` empty to scan a live, verified list of top companies automatically.
- **Powerful Filtering**: Filter by keywords, excluded title terms, locations, departments, remote-only, and recency (`postedWithinDays`).
- **AI Agent & MCP Ready**: Flat, standardized JSON schema ready for Claude MCP, Cursor, n8n, Make, LangChain, and recruiting pipelines.

## Input Example

```json
{
  "companies": ["stripe","anthropic","databricks","cloudflare"],
  "keywords": ["engineer", "ai"],
  "remoteOnly": false,
  "maxItems": 100
}
```

## Output Example

```json
{
  "ats": "greenhouse",
  "companySlug": "stripe",
  "companyName": "stripe",
  "jobId": "123456",
  "title": "Senior Software Engineer",
  "department": "Engineering",
  "team": "Platform",
  "location": "San Francisco, CA",
  "country": "United States",
  "workplaceType": "remote",
  "employmentType": "FullTime",
  "compensation": null,
  "publishedAt": "2026-12-10T14:22:00.000Z",
  "updatedAt": "2026-12-10T14:22:00.000Z",
  "jobUrl": "https://example.com/jobs/123456",
  "applyUrl": "https://example.com/jobs/123456",
  "descriptionText": null,
  "scrapedAt": "2026-12-15T04:00:00.000Z"
}
```

## Use with AI Agents (MCP) & Automation

- **Claude / Cursor / MCP**: Connect via Apify MCP Server (`https://mcp.apify.com`) and prompt your agent to search live Greenhouse roles.
- **n8n / Make / Zapier**: Schedule daily runs with `postedWithinDays: 1` to stream fresh openings into Slack, Airtable, or your CRM.

## Data Ethics & Scope

This Actor collects strictly **publicly listed job postings** exposed via public career board endpoints. It never accesses private accounts or personal candidate data.
