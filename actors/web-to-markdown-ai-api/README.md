# Web-to-Markdown & AI Reader API — Convert Web Pages to LLM-Ready Markdown

Turn any public URL, documentation page, blog post, or article into **clean, noise-free Markdown ready for AI agents, RAG pipelines, LLM training data, and MCP servers** — without launching slow headless browsers.

## Key Advantages
- **Built for AI, RAG & MCP**: Automatically strips navigation, scripts, styles, footers, and boilerplate to focus on main article content, returning exact `wordCount` and `estimatedTokens`.
- **Ultra-Fast 256 MB Pure HTTP Engine**: Runs in ~2 seconds with zero browser startup overhead and predictable Pay-Per-Event pricing (`$1.00 / 1,000 pages`).
- **Rich Structured Metadata**: Extracts `title`, `metaDescription`, `canonicalUrl`, `author`, `publishedAt`, `lang`, and structured `headings`.
- **Optional Depth-1 Crawl**: Enable `crawlSubpages` to ingest documentation trees or multi-page guides in one call.

## Input Example
```json
{
  "urls": [
    "https://docs.anthropic.com/en/docs/welcome",
    "https://modelcontextprotocol.io/introduction"
  ],
  "crawlSubpages": false,
  "maxCharsPerPage": 25000,
  "maxItems": 25
}
```

## Output Example
```json
{
  "url": "https://docs.anthropic.com/en/docs/welcome",
  "domain": "docs.anthropic.com",
  "httpStatus": 200,
  "title": "Welcome - Anthropic",
  "wordCount": 640,
  "estimatedTokens": 1120,
  "headingsCount": 8,
  "markdown": "# Welcome\n\nGet started with Claude..."
}
```
