# Multi-ATS Jobs Aggregator API (Greenhouse, Ashby, Lever, SmartRecruiters)

Query live job openings across **4 major Applicant Tracking Systems (Greenhouse, Ashby, Lever, SmartRecruiters)** in a single run with one unified, AI/MCP-ready JSON schema.

## Key Features

- **4 ATS Platforms, 1 Normalized Schema**: No more merging mismatched schemas across Greenhouse, Ashby, Lever, and SmartRecruiters.
- **65+ Verified Tech, AI & Enterprise Companies Built In**: Includes Stripe, Anthropic, OpenAI, Databricks, Cloudflare, Coinbase, Linear, Notion, Ramp, Perplexity, Palantir, Wise, Canva, Bosch, and more — or supply your own company slugs/URLs.
- **Zero Headless Browser Cost**: Uses official public JSON APIs at 128 MB RAM for blazing speed and ultra-low compute cost.
- **Balanced Round-Robin Sampling**: When `maxItems` is capped, results are evenly interleaved across boards and ATS platforms.
- **Built for AI Agents (MCP) & Automation**: Ideal for job-matching agents, talent intelligence, recruiting alerts, and n8n/Make workflows.

## Input Example

```json
{
  "sources": ["greenhouse", "ashby", "lever", "smartrecruiters"],
  "keywords": ["machine learning", "backend"],
  "remoteOnly": true,
  "postedWithinDays": 14,
  "maxItems": 200
}
```

## Standardized Output Fields

Every record includes: `ats`, `companySlug`, `companyName`, `jobId`, `title`, `department`, `team`, `location`, `country`, `workplaceType`, `employmentType`, `compensation`, `publishedAt`, `updatedAt`, `jobUrl`, `applyUrl`, `descriptionText`, `scrapedAt`.
