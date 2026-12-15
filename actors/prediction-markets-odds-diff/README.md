# Kalshi vs Polymarket Odds Diff & Arbitrage API

Compare live Kalshi and Polymarket prediction markets side-by-side: cross-venue probability discrepancies, executable arbitrage edge %, combined 24h volume, and unified live odds feed (MCP-ready).

## Why use this Actor?
- **Pure HTTP / JSON API (No headless browser):** Runs in seconds at 256 MB RAM with ultra-low compute overhead.
- **Clean, normalized output:** Ready for JSON, CSV, Excel, n8n, Make, Zapier, and AI agents via **Apify MCP**.
- **Transparent Pay-Per-Event pricing:** You only pay for actual returned dataset items.

## Popular Use Cases
- Cross-exchange prediction market arbitrage scanning (Kalshi vs Polymarket)
- Consensus probability signals for macro, election, crypto & sports models
- Automated n8n / Telegram / Slack alerts when odds diverge across regulated vs on-chain venues

## Output Fields
All records follow a strict JSON Schema defined in `dataset_schema.json`, including:
- `recordType`
- `matchScore`
- `category`
- `kalshiTicker`
- `kalshiTitle`
- `kalshiProbPct`
- `kalshiVolume24h`
- `kalshiUrl`
- `polymarketId`
- `polymarketQuestion`
- `polymarketProbPct`
- `polymarketVolume24h`
- `polymarketLiquidity`
- `polymarketUrl`
- `signedDiffPct`
- `absDiffPct`
- `grossArbEdgePct`
- `recommendedStrategy`
- `combinedVolume24h`
- `scrapedAt`

## Compliance
This Actor accesses only publicly available endpoints and never requires private credentials or bypasses authentication or paywalls.
