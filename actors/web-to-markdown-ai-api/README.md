# Web-to-Markdown & AI Reader API — Ultra-Fast Pure-HTTP Reader for RAG & MCP ($1.00 / 1k)

Convert any public web page, documentation site, blog post, or article into **clean, noise-free LLM-ready Markdown** with exact `wordCount`, `estimatedTokens`, structured headings, and metadata — **10× faster and 8× lighter than headless browser crawlers**.

**`$1.00 / 1,000 pages`** · **`$0` Actor Start fee** · **Apify free `$5/mo` tier = 5,000 pages** · **256 MB RAM (~2s runs)** · **Zero Playwright timeouts in Claude / Cursor MCP**

## Why AI Agents & RAG Pipelines Choose This Over Browser Crawlers

| Metric | Headless Browser Crawler (Playwright) | **Web-to-Markdown & AI Reader API (Pure HTTP)** |
|---|---|---|
| **Speed per Run (2–10 pages)** | 30–90 seconds (browser cold start) | **1.5 – 4 seconds** (direct HTTP) |
| **Memory Footprint** | `1,500 – 4,000 MB RAM` | **`128 – 256 MB RAM`** |
| **Pricing** | Compute-heavy + proxy burn | **`$1.00 / 1k pages`** (`$0` start fee) |
| **Claude / Cursor MCP Timeout Risk** | High | **Near zero** (sub-5s responses) |
| **LLM Token Planning** | Manual | **Built-in `wordCount` + `estimatedTokens` + `maxCharsPerPage`** |

## Key Features
- **Clean Article Extraction:** Strips scripts, styles, navbars, cookie banners, and footers automatically to maximize signal-to-noise ratio for RAG chunking.
- **Exact LLM Token Estimates:** Returns `wordCount`, `estimatedTokens`, `headings`, `headingsCount`, `author`, `publishedAt`, `canonicalUrl`, `metaDescription`, and `lang`.
- **Optional Depth-1 Documentation Crawl:** Enable `crawlSubpages: true` to ingest linked same-domain docs/guides up to `maxSubpagesPerUrl`.
- **Context-Window Safe:** Cap output cleanly per page using `maxCharsPerPage` (default `25,000` chars).

## Connect to Claude Desktop or Cursor via Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "web-to-markdown": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/web-to-markdown-ai-reader-api"
    }
  }
}
```

## Input Example

```json
{
  "urls": [
    "https://docs.anthropic.com/en/docs/welcome",
    "https://modelcontextprotocol.io/introduction"
  ],
  "crawlSubpages": false,
  "maxCharsPerPage": 25000,
  "includeLinks": false,
  "maxItems": 25
}
```

## Output Example

```json
{
  "url": "https://modelcontextprotocol.io/introduction",
  "finalUrl": "https://modelcontextprotocol.io/introduction",
  "domain": "modelcontextprotocol.io",
  "httpStatus": 200,
  "title": "Introduction - Model Context Protocol",
  "metaDescription": "Get started with the Model Context Protocol (MCP)",
  "lang": "en",
  "wordCount": 612,
  "estimatedTokens": 815,
  "headingsCount": 7,
  "markdown": "# Introduction\n\nMCP is an open protocol that standardizes how applications provide context to LLMs...",
  "scrapedAt": "2026-12-24T14:00:00.000Z"
}
```

## More Pure-HTTP APIs by FastData Studio
- **B2B Tech Stack, Hiring Signals & 7-ATS Jobs API (`$1.00 / 1k` — TheirStack Alternative):** [Run Actor](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api) · [Free 119-Company Live Sample](https://nguyenkhoa6112000-design.github.io/apify-factory/signals.html)
- **Website Email, Phone & Social Contact API** · **Bulk Email Deliverability Verifier** · **Shopify Store Products & Pricing API** · **Y Combinator Companies & Jobs API**

## Data Ethics & Scope
Fetches strictly **publicly accessible web pages** over standard HTTP. Never bypasses paywalls, authentication walls, or anti-bot challenges.
