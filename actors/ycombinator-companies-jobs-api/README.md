# Y Combinator Companies & Startup Jobs API

Extract 6,400+ Y Combinator companies (batches, industries, team size, hiring flags, websites) and live YC startup job openings with salary & equity ranges via fast JSON API.

## Why use this Actor?
- **Pure HTTP / JSON API (No headless browser):** Runs in seconds at 256 MB RAM with ultra-low compute overhead.
- **Clean, normalized output:** Ready for JSON, CSV, Excel, n8n, Make, Zapier, and AI agents via **Apify MCP**.
- **Transparent Pay-Per-Event pricing:** You only pay for actual returned dataset items.

## Popular Use Cases
- B2B SaaS outbound prospecting to newly funded YC batches
- VC deal-flow & startup market mapping across 6,400+ YC companies
- Startup recruiting & engineering job aggregation with salary/equity bands

## Output Fields
All records follow a strict JSON Schema defined in `dataset_schema.json`, including:
- `recordType`
- `companyId`
- `name`
- `slug`
- `batch`
- `status`
- `isHiring`
- `topCompany`
- `teamSize`
- `industry`
- `subindustry`
- `tags`
- `locations`
- `oneLiner`
- `website`
- `ycUrl`
- `jobId`
- `title`
- `companyName`
- `role`
- `location`
- `salaryRange`
- `equityRange`
- `jobUrl`
- `scrapedAt`

## Compliance
This Actor accesses only publicly available endpoints and never requires private credentials or bypasses authentication or paywalls.
