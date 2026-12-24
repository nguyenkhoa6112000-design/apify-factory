# Y Combinator Companies & Startup Jobs API — 6,400+ Funded Startups ($1.00 / 1k)

Extract **6,400+ Y Combinator companies** (batches, industries, tags, team sizes, `isHiring` flags, websites, one-liners) AND **live YC startup job postings with explicit salary & equity ranges** via fast pure-HTTP JSON — built for **B2B SaaS outbound prospecting, VC deal flow, Clay enrichment, and startup recruiting**.

**`$1.00 / 1,000 records`** · **`$0` Actor Start fee** · **Apify free `$5/mo` tier = 5,000 YC companies/jobs** · **256 MB RAM (~3s runs)** · **MCP & Clay Ready**

## Why Sales, VC & Recruiting Teams Use This Actor

| Capability | Browser YC Scrapers | **Y Combinator Companies & Jobs API (Pure HTTP)** |
|---|---|---|
| **Speed (All 6,400+ YC Startups)** | 5–15 minutes (infinite scroll) | **~3 seconds** (direct JSON index) |
| **Memory & Compute Cost** | `1.5–2 GB RAM` | **`256 MB RAM`** (`~$0.002` compute) |
| **Modes Included** | Companies OR jobs only | **`companies`, `jobs`, or `both` in 1 Actor** |
| **Precision Targeting** | Manual CSV filtering | **Filter by `batches` (`W26`, `S25`), `industries`, `tags`, `hiringOnly`, `minTeamSize`, `locations`** |
| **Live Compensation Data** | Often missing | **Explicit `salaryRange` & `equityRange` in `jobs` mode** |

## Popular B2B & Recruiting Playbooks
- **Newly Funded Outbound Lists:** Filter `batches: ["W26", "F25", "S25"]` + `industries: ["B2B", "Artificial Intelligence"]` + `hiringOnly: true` → pipe websites straight into our **Website Contact Extractor** & **B2B Tech Stack / Multi-ATS API**!
- **VC & Market Mapping:** Pull all active YC companies by tag (`Generative AI`, `Fintech`, `Developer Tools`, `Robotics`) with headcount (`minTeamSize`) and descriptions.
- **High-Intent Startup Recruiting:** Switch `mode: "jobs"` to pull live YC engineering, product, and GTM roles complete with salary & equity bands.

## Connect to Claude Desktop or Cursor via Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "yc-companies-jobs": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/ycombinator-companies-jobs-api"
    }
  }
}
```

## Input Example

```json
{
  "mode": "companies",
  "batches": ["W26", "S25", "W25"],
  "industries": ["B2B", "Artificial Intelligence"],
  "hiringOnly": true,
  "minTeamSize": 5,
  "maxItems": 200
}
```

## Output Example (`companies` mode)

```json
{
  "recordType": "company",
  "companyId": "29412",
  "name": "Example YC AI Startup",
  "slug": "example-yc-ai",
  "batch": "W25",
  "status": "Active",
  "isHiring": true,
  "topCompany": false,
  "teamSize": 14,
  "industry": "B2B",
  "subindustry": "Engineering, Product and Design",
  "tags": ["Artificial Intelligence", "B2B", "SaaS"],
  "locations": "San Francisco, CA, USA",
  "oneLiner": "Automated data workflows for enterprise revenue teams",
  "website": "https://www.ycombinator.com/companies",
  "ycUrl": "https://www.ycombinator.com/companies",
  "scrapedAt": "2026-12-24T14:00:00.000Z"
}
```

## Pair With FastData Studio's Full B2B GTM Suite
- **Detect Their Tech Stack & Buying Intent (`$1.00 / 1k`):** [B2B Tech Stack, Hiring Signals & Multi-ATS API](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api) ([Free 119-Company Live Sample](https://nguyenkhoa6112000-design.github.io/apify-factory/signals.html))
- **Extract Founder/Team Contacts (`$2.00 / 1k`):** Website Email, Phone & Social Contact API
- **Verify MX/SPF/DMARC (`$0.80 / 1k`):** Bulk Email Deliverability Verifier

## Data Ethics & Scope
Accesses strictly **publicly listed Y Combinator directory and public job board data**. Never requires private credentials or bypasses paywalls.
