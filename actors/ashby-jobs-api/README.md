# Ashby Jobs & Salaries API Scraper — $0.90 / 1,000 Jobs

Scrape live job listings, **explicit salary/compensation bands**, remote flags, and full descriptions from Ashby career boards (**OpenAI, Perplexity, Cognition, Harvey, Linear, Notion, Ramp, Cohere, ElevenLabs, Supabase, n8n, Replit, PostHog & any custom company**) via official public JSON API.

**$0.90 per 1,000 jobs** · **No Actor Start fee** · **Zero headless browser overhead** · **128–256 MB RAM** · **MCP & n8n ready**

> **Live free sample:** Browse **4,300+ live Remote Tech & AI jobs with verified published salaries** (auto-updated daily + free CSV) powered by our ATS APIs: [Remote Tech & AI Salaries Live Explorer](https://nguyenkhoa6112000-design.github.io/apify-factory/)

## Why Use This Actor?

- **Direct Public Ashby JSON API (`?includeCompensation=true`):** Extracts structured `compensation`, `workplaceType`, `department`, `team`, `publishedAt`, and `applyUrl` cleanly with zero proxy costs.
- **Unbeatable $0.90 / 1k Pricing:** Apify's free `$5` credit pulls over **5,500 live AI startup jobs & salary bands**.
- **Built-In 48 Verified AI & Tech Boards:** Leave `companies` empty to scan 48 pre-verified flagship Ashby boards immediately, or pass custom slugs / full `jobs.ashbyhq.com/...` URLs.
- **Powerful Filtering:** Filter by `keywords`, `excludeKeywords`, `locations`, `departments`, `remoteOnly`, and `postedWithinDays`.
- **Need 7 ATS Platforms (incl. Fortune 500 Workday) + 750 Boards + Domain Auto-Detect?** Upgrade to our [Workday, Greenhouse, Ashby, Lever, SmartRecruiters & Multi-ATS Jobs API (v2.1, $1/1k)](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api).

## Connect to Claude Desktop / Cursor via Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "ashby-jobs-api": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/ashby-jobs-api-scraper"
    }
  }
}
```

## Input Example

```json
{
  "companies": ["openai", "perplexity", "cognition", "harvey", "linear", "ramp", "n8n"],
  "keywords": ["engineer", "ai"],
  "remoteOnly": false,
  "postedWithinDays": 14,
  "maxItems": 150
}
```

## Output Example

```json
{
  "ats": "ashby",
  "companySlug": "openai",
  "companyName": "openai",
  "jobId": "c1f8a9...",
  "title": "Software Engineer, Applied AI",
  "department": "Engineering",
  "team": "Applied AI",
  "location": "San Francisco, CA",
  "country": "United States",
  "workplaceType": "hybrid",
  "employmentType": "FullTime",
  "compensation": "$245K – $385K • Offers Equity",
  "publishedAt": "2026-12-15T18:00:00.000Z",
  "updatedAt": "2026-12-15T18:00:00.000Z",
  "jobUrl": "https://jobs.ashbyhq.com/openai/...",
  "applyUrl": "https://jobs.ashbyhq.com/openai/.../application",
  "descriptionText": null,
  "scrapedAt": "2026-12-19T14:00:00.000Z"
}
```

## Use with AI Agents (MCP) & Automation

- **Claude / Cursor / MCP:** Connect via Apify MCP Server (`https://mcp.apify.com`) and prompt your agent to search live Ashby roles and salary ranges.
- **n8n / Make / Clay:** Schedule daily runs with `postedWithinDays: 1` to stream fresh startup openings into Slack, Airtable, or your CRM.

## Data Ethics & Scope

This Actor collects strictly **publicly listed job postings** exposed via public career board endpoints. It never accesses private accounts or personal candidate data.
