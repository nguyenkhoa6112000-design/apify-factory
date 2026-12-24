# Shopify Store Products & Pricing API — Fast E-Commerce Competitor Tracker ($1.00 / 1k)

Extract complete product catalogs, variant pricing, **automatic discount percentages (`discountPct`)**, **live stock availability (`inStock`, `availableVariants`)**, images, vendors, tags, and collections from any public Shopify storefront via direct JSON endpoints — **up to 5× cheaper than browser-based e-commerce scrapers**.

**`$1.00 / 1,000 products`** · **`$0` Actor Start fee** · **Apify free `$5/mo` tier = 5,000 products** · **256 MB RAM** · **Zero headless browser / proxy burn**

## Why E-Commerce Brands, Agencies & Dropshippers Switch to Pure-HTTP Shopify API

| Metric | Browser Shopify Scrapers | **Shopify Store Products & Pricing API (Pure HTTP)** |
|---|---|---|
| **Cost per 1,000 Products** | `$3.00 – $5.00 / 1k` + proxies | **`$1.00 / 1k`** (`$0` start fee) |
| **Pagination Speed** | 1 page at a time in Chrome | **Up to 250 products/request** via `/products.json` |
| **Memory Usage** | `1,000 – 2,000 MB RAM` | **`128 – 256 MB RAM`** |
| **Sale & Stock Intelligence** | Raw HTML parsing | **Computed `priceMin`, `priceMax`, `compareAtPriceMax`, `discountPct`, `onSale`, `inStock`** |
| **Targeted Filtering** | Post-processing required | **Built-in `collectionHandle`, `keywords`, `inStockOnly`, `onSaleOnly`** |

## Key Features
- **Multi-Store Competitor Monitoring:** Pass dozens of competitor Shopify domains (`allbirds.com`, `colourpop.com`, `gymshark.com`...) in one scheduled run.
- **Automatic Discount & Restock Signals:** Computes `priceMin`, `priceMax`, `compareAtPriceMax`, `discountPct`, `onSale`, `inStock`, `availableVariants`, and `totalVariants` cleanly per SKU.
- **Collection & Keyword Filtering:** Target a single collection (`collectionHandle: "best-sellers"`) or filter strictly to discounted items (`onSaleOnly: true`) and in-stock SKUs (`inStockOnly: true`).
- **n8n / Make / Google Sheets / MCP Ready:** Flat, clean JSON/CSV schema ready for daily competitor price-drop alerts in Slack, Airtable, or BI dashboards.

## Connect to Claude Desktop or Cursor via Apify MCP (5 Lines)

```json
{
  "mcpServers": {
    "shopify-products": {
      "url": "https://mcp.apify.com/?tools=fastdata-studio/shopify-store-products-api"
    }
  }
}
```

## Input Example

```json
{
  "stores": [
    "www.allbirds.com",
    "colourpop.com"
  ],
  "collectionHandle": "",
  "keywords": [],
  "inStockOnly": true,
  "onSaleOnly": false,
  "includeDescription": false,
  "maxPagesPerStore": 3,
  "maxItems": 100
}
```

## Output Example

```json
{
  "store": "allbirds.com",
  "productId": "7412981039184",
  "handle": "mens-tree-runner-go",
  "title": "Men's Tree Runner Go",
  "vendor": "Allbirds",
  "productType": "Shoes",
  "priceMin": 96,
  "priceMax": 120,
  "compareAtPriceMax": 120,
  "discountPct": 20,
  "onSale": true,
  "inStock": true,
  "availableVariants": 8,
  "totalVariants": 10,
  "tags": ["mens", "runners", "sustainable"],
  "imageUrl": "https://cdn.shopify.com/s/files/1/1104/4168/files/tree-runner-go.png",
  "imagesCount": 6,
  "productUrl": "https://www.allbirds.com/products/mens-tree-runner-go",
  "descriptionText": null,
  "scrapedAt": "2026-12-24T14:00:00.000Z"
}
```

## Data Ethics & Scope
Collects strictly **publicly exposed storefront product catalog JSON** from public Shopify stores. Never accesses private store admin APIs, checkout flows, or customer data.
