# Remote Jobs Feed API (5 Sources Unified)

Aggregate live remote job postings across 5 top remote boards (RemoteOK, Remotive, Arbeitnow, Himalayas, Jobicy) in one deduplicated JSON feed with salary, tags & keyword filters.

## Why use this Actor?
- **Pure HTTP / JSON API (No headless browser):** Runs in seconds at 256 MB RAM with ultra-low compute overhead.
- **Clean, normalized output:** Ready for JSON, CSV, Excel, n8n, Make, Zapier, and AI agents via **Apify MCP**.
- **Transparent Pay-Per-Event pricing:** You only pay for actual returned dataset items.

## Popular Use Cases
- Power remote job boards, newsletters, and Slack/Discord job bots
- AI career assistants & job-matching agents via Apify MCP / n8n
- Track remote hiring volume & salary bands across 5 global boards in one run

## Output Fields
All records follow a strict JSON Schema defined in `dataset_schema.json`, including:
- `source`
- `jobId`
- `title`
- `companyName`
- `category`
- `tags`
- `location`
- `salaryMin`
- `salaryMax`
- `salaryCurrency`
- `employmentType`
- `publishedAt`
- `jobUrl`
- `applyUrl`
- `descriptionText`
- `scrapedAt`

## Compliance
This Actor accesses only publicly available endpoints and never requires private credentials or bypasses authentication or paywalls.
