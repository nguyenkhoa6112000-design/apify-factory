# Polymarket Prediction Markets & Live Odds API

Extract live Polymarket prediction markets via official Gamma REST API: YES/NO probabilities, best bid/ask, spread, 24h volume, liquidity, tags, and resolution rules. Fast, browser-free, MCP-ready.

## Why use this Actor?
- **Pure HTTP / JSON API (No headless browser):** Runs in seconds at 256 MB RAM with ultra-low compute overhead.
- **Clean, normalized output:** Ready for JSON, CSV, Excel, n8n, Make, Zapier, and AI agents via **Apify MCP**.
- **Transparent Pay-Per-Event pricing:** You only pay for actual returned dataset items.

## Popular Use Cases
- Real-time prediction market dashboards & quant pipelines
- AI trading & news-forecasting agents via Apify MCP
- Liquidity, spread, and 24h volume surveillance across Crypto, Politics, Fed & Sports

## Output Fields
All records follow a strict JSON Schema defined in `dataset_schema.json`, including:
- `platform`
- `marketId`
- `conditionId`
- `eventId`
- `eventSlug`
- `eventTitle`
- `question`
- `slug`
- `category`
- `tags`
- `active`
- `closed`
- `outcomes`
- `yesPrice`
- `noPrice`
- `impliedProbabilityPct`
- `bestBid`
- `bestAsk`
- `spread`
- `volume`
- `volume24h`
- `liquidity`
- `endDate`
- `resolutionSource`
- `marketUrl`
- `scrapedAt`

## Compliance
This Actor accesses only publicly available endpoints and never requires private credentials or bypasses authentication or paywalls.
