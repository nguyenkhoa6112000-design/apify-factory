# Luma Events & Meetups API Scraper

Extract live Luma (lu.ma) tech, AI, startup & community events across global cities via fast public JSON API: dates, venues, coordinates, hosts, guest counts, ticket prices & direct URLs.

## Why use this Actor?
- **Pure HTTP / JSON API (No headless browser):** Runs in seconds at 256 MB RAM with ultra-low compute overhead.
- **Clean, normalized output:** Ready for JSON, CSV, Excel, n8n, Make, Zapier, and AI agents via **Apify MCP**.
- **Transparent Pay-Per-Event pricing:** You only pay for actual returned dataset items.

## Popular Use Cases
- Discover AI, tech, Web3 & VC side-events in SF, NYC, London, Singapore & global hubs
- B2B event prospecting & sponsor lead generation
- Automated local event digests for communities & AI concierge agents

## Output Fields
All records follow a strict JSON Schema defined in `dataset_schema.json`, including:
- `platform`
- `eventId`
- `citySlug`
- `name`
- `startAt`
- `endAt`
- `timezone`
- `locationType`
- `city`
- `region`
- `country`
- `countryCode`
- `fullAddress`
- `latitude`
- `longitude`
- `calendarName`
- `calendarSlug`
- `hostNames`
- `guestCount`
- `ticketCount`
- `isFree`
- `priceCents`
- `currency`
- `isSoldOut`
- `spotsRemaining`
- `waitlistActive`
- `coverUrl`
- `eventUrl`
- `scrapedAt`

## Compliance
This Actor accesses only publicly available endpoints and never requires private credentials or bypasses authentication or paywalls.
