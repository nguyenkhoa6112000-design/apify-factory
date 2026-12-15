# Kalshi Prediction Markets & Live Odds API

Extract live prediction markets, YES/NO bid-ask quotes, implied probabilities, spreads, 24h volume, open interest, and settlement rules from **Kalshi** via its official public REST API.

## Why Use This Actor?

- **Clean Event-Enriched Markets**: Joins Kalshi events and nested markets so every row carries its real `category`, `eventTitle`, and direct `marketUrl`.
- **Parlay Noise Filter Built In**: Automatically excludes multivariate combo parlays (`excludeMultivariate: true`) so analysts and AI trading agents get clean single-outcome markets.
- **Pre-Computed Trading Metrics**: Includes `midPrice`, `impliedProbabilityPct`, `spread`, `volume24h`, and `openInterest`, sorted by 24h volume.
- **Ultra-Fast 128 MB RAM Execution**: Pure HTTP/JSON with zero browser overhead — ideal for high-frequency polling, n8n alerts, and **MCP AI agents**.

## Input Example

```json
{
  "status": "open",
  "categories": ["Economics", "Politics", "Crypto"],
  "minVolume24h": 1000,
  "excludeMultivariate": true,
  "maxItems": 100
}
```

## Output Example

```json
{
  "platform": "kalshi",
  "ticker": "KXFEDDECISION-26DEC-H0",
  "eventTicker": "KXFEDDECISION-26DEC",
  "seriesTicker": "KXFEDDECISION",
  "category": "Economics",
  "eventTitle": "Fed decision in December?",
  "title": "Fed maintains rate",
  "status": "active",
  "yesBid": 0.62,
  "yesAsk": 0.64,
  "noBid": 0.36,
  "noAsk": 0.38,
  "lastPrice": 0.63,
  "midPrice": 0.63,
  "impliedProbabilityPct": 63,
  "spread": 0.02,
  "volume": 1245000,
  "volume24h": 95400,
  "openInterest": 412000,
  "closeTime": "2026-12-18T19:00:00Z",
  "marketUrl": "https://kalshi.com/markets/kxfeddecision-26dec",
  "isMultivariate": false,
  "scrapedAt": "2026-12-15T04:00:00.000Z"
}
```

## Use with AI Agents (MCP)

Connect via Apify MCP (`https://mcp.apify.com`) to let Claude, Cursor, or custom trading research agents query live Kalshi odds, spreads, and settlement rules on demand.
