# Multi-ATS Jobs Aggregator API (Greenhouse, Ashby, Lever, SmartRecruiters)

Search **28,000+ live job openings & salary ranges** across **123 pre-verified tech, AI, fintech & enterprise career boards** on **Greenhouse, Ashby, Lever, and SmartRecruiters** in one unified API run — or plug in your own company slugs/URLs.

**$2.00 per 1,000 jobs** · **No login** · **No proxy required** · **256 MB RAM** · **~3–8s runtime**

## Why Use Direct ATS JSON APIs?

| Feature | This Actor (`Multi-ATS API`) | Typical Job Board Scrapers |
|---|---|---|
| Price per 1,000 jobs | **$2.00** (PPE) | $5.00 – $12.00+ |
| Headless Browser / Proxy Cost | **$0** (Direct JSON APIs) | Heavy browser + residential proxy |
| Zero-Config Company Presets | **123 live verified boards (28,000+ jobs)** | Manual URLs required |
| Compensation / Salary Filter | Built-in (`hasSalaryOnly`) | Often missing |
| Daily Hiring Signals (`postedWithinDays`) | Built-in + `sortBy: "newest"` | Requires custom filtering |
| AI Agent / MCP / n8n Ready | 1 normalized JSON schema | Mismatched per-site schemas |

## Built-in Company Presets (Zero Slugs Needed)

Pick a preset from `companyPreset` and type a keyword — no company slug research needed:

- **`top-ai-tech`** *(32 boards, ~2.5s)*: OpenAI, Anthropic, Stripe, Databricks, Perplexity, Cognition, Harvey, Figma, Vercel, Cloudflare, Scale AI, Linear, Notion, Ramp, Supabase, Replit, n8n, Palantir, Canva, Wise, ServiceNow, and more.
- **`all-verified-123`** *(123 boards, 28,000+ live jobs, ~8s)*: Full verified directory across Greenhouse (50), Ashby (48), Lever (10), and SmartRecruiters (15).
- **`ai-devtools`** *(39 boards)*: Frontier AI labs, inference platforms, vector DBs, and developer infrastructure startups.
- **`fintech-saas`** *(35 boards)*: Stripe, Brex, Ramp, Coinbase, Plaid/Mercury/Chime, Okta, Datadog, Klaviyo, Intercom, Vanta, Wise, and more.
- **`enterprise-global`** *(34 boards)*: Anduril, Waymo, Samsara, Palantir, Bosch, Eurofins, Experian, LVMH, ServiceNow, Thales, Continental, and more.
- **`custom`**: Scan exclusively the custom board slugs or career URLs you pass in.

## Input Examples

### 1. Daily AI & Engineering Hiring Signals (n8n / Slack / CRM)
```json
{
  "companyPreset": "all-verified-123",
  "searchQuery": "AI Engineer, Machine Learning, LLM",
  "postedWithinDays": 1,
  "sortBy": "newest",
  "maxItems": 100
}
```

### 2. Remote Roles With Published Salaries Only
```json
{
  "companyPreset": "all-verified-123",
  "remoteOnly": true,
  "hasSalaryOnly": true,
  "sortBy": "newest",
  "maxItems": 200
}
```

### 3. Custom Company Watchlist
```json
{
  "companyPreset": "custom",
  "greenhouseCompanies": ["stripe", "anthropic", "figma"],
  "ashbyCompanies": ["openai", "linear", "n8n"],
  "leverCompanies": ["palantir"],
  "smartrecruitersCompanies": ["Canva", "Wise"],
  "includeDescription": true,
  "maxItems": 200
}
```

## Standardized Output Schema

Every dataset item shares the exact same clean JSON structure:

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
  "scrapedAt": "2026-12-16T12:00:00.000Z"
}
```
