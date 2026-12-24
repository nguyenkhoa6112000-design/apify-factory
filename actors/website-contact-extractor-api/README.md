# Website Email, Phone & Social Contact API — Pure-HTTP B2B Lead Enrichment ($2.00 / 1k)

Extract **verified public business emails, phone numbers, LinkedIn, X/Twitter, GitHub, YouTube, Instagram, Facebook, TikTok, Discord, and public tech stack signals** from any list of company websites — scanning homepages plus automatically discovered `/contact`, `/about`, `/team`, and `/press` pages in pure HTTP.

**`$2.00 / 1,000 domains`** · **`$0` Actor Start fee** · **Apify free `$5/mo` tier = 2,500 enriched companies** · **256 MB RAM** · **Clay, n8n, HubSpot & MCP Ready**

## Why Outbound Agencies, Clay Builders & RevOps Teams Use This Actor

| Capability | Browser Contact Scrapers | **Website Contact Extractor API (Pure HTTP)** |
|---|---|---|
| **Speed (50 domains)** | 3–8 minutes (Playwright) | **15 – 35 seconds** (concurrent HTTP) |
| **Memory & Compute Cost** | `1–2 GB RAM` + residential proxies | **`256 MB RAM`**, zero proxy required |
| **Multi-Page Discovery** | Homepage only (misses `/contact`) | **Auto-discovers `/contact`, `/about`, `/team`, `/press`** |
| **Obfuscated Email Decoding** | Misses `[at]` / `[dot]` | **Decodes `[at]` / `(at)` / `[dot]` + filters `.png`/junk** |
| **Built-in Tech Hints** | None | **Flags Shopify, HubSpot, Stripe, Next.js, Webflow, Cloudflare...** |

## Key Features
- **Smart Multi-Page Scanning (`maxPagesPerDomain`):** Automatically discovers and crawls internal `/contact`, `/contact-us`, `/about`, `/team`, `/support`, and `/press` pages so emails off the homepage are captured cleanly.
- **Noise-Free Email Ranking:** Filters out asset false positives (`.png`, `.svg`, `sentry.io`, `wixpress.com`, `noreply@`) and ranks **exact domain-matching business emails** first (`primaryEmail`).
- **Complete Social Profile Extraction:** Captures company LinkedIn, X/Twitter, GitHub, YouTube, Instagram, Facebook, TikTok, and Discord links in one pass.
- **Pairs Seamlessly With Our Bulk Email Verifier & B2B Hiring Signals API:** Enrich domains from **Clay / HubSpot / Google Sheets** → verify MX/SPF/DMARC → feed straight into outbound sequences.

## Connect to Claude Desktop or Cursor via Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "website-contact-extractor": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/website-contact-extractor-api"
    }
  }
}
```

## Input Example

```json
{
  "urls": [
    "https://www.anthropic.com",
    "https://www.ycombinator.com/contact",
    "https://linear.app"
  ],
  "maxPagesPerDomain": 4,
  "includeTechStack": true
}
```

## Output Example

```json
{
  "domain": "linear.app",
  "url": "https://linear.app",
  "companyTitle": "Linear – Plan and build products",
  "primaryEmail": "hello@linear.app",
  "emails": ["hello@linear.app", "security@linear.app"],
  "emailCount": 2,
  "phones": [],
  "phoneCount": 0,
  "linkedin": "https://www.linkedin.com/company/linearapp",
  "twitter": "https://x.com/linear",
  "github": "https://github.com/linear",
  "techHints": ["Next.js", "Cloudflare"],
  "pagesScannedCount": 3,
  "scrapedAt": "2026-12-24T14:00:00.000Z"
}
```

## Recommended B2B Outbound Stack (FastData Studio)
1. **Find Fast-Growing ICP Accounts + Tech Stacks (`$1.00 / 1k`):** [B2B Tech Stack, Hiring Signals & Multi-ATS API](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api) ([Free 119-Company Live Sample](https://nguyenkhoa6112000-design.github.io/apify-factory/signals.html))
2. **Extract Public Contacts (`$2.00 / 1k`):** This Actor (`website-contact-extractor-api`)
3. **Verify Deliverability Before Sending (`$0.80 / 1k`):** Bulk Email & Domain Deliverability Verifier

## Data Ethics & Scope
Collects strictly **publicly published business contact details** from public company web pages. Never bypasses authentication or scrapes private personal data.
