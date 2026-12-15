# Substack Leaderboards & Newsletter Posts API

Extract Substack top paid & trending category leaderboards or structured newsletter post archives (likes, comments, restacks, audience, wordcount) via fast public JSON API. No browser needed.

## Why use this Actor?
- **Pure HTTP / JSON API (No headless browser):** Runs in seconds at 256 MB RAM with ultra-low compute overhead.
- **Clean, normalized output:** Ready for JSON, CSV, Excel, n8n, Make, Zapier, and AI agents via **Apify MCP**.
- **Transparent Pay-Per-Event pricing:** You only pay for actual returned dataset items.

## Popular Use Cases
- Newsletter sponsorship outreach & creator economy lead lists
- Track rising paid Substack publications by niche
- Content intelligence & AI research digests from top newsletters

## Output Fields
All records follow a strict JSON Schema defined in `dataset_schema.json`, including:
- `recordType`
- `category`
- `categorySlug`
- `rankingType`
- `rank`
- `publicationId`
- `name`
- `subdomain`
- `customDomain`
- `authorName`
- `description`
- `rankingDetail`
- `freeSubscriberCount`
- `publicationUrl`
- `postId`
- `title`
- `subtitle`
- `audience`
- `postDate`
- `reactionCount`
- `commentCount`
- `restacks`
- `wordcount`
- `postUrl`
- `scrapedAt`

## Compliance
This Actor accesses only publicly available endpoints and never requires private credentials or bypasses authentication or paywalls.
