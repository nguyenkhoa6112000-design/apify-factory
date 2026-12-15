# Apify Factory — Batch #1, #2 & #3 (18 Production Actors)

Monorepo sản xuất và bảo trì Actor chuẩn **Apify Store 2026 (Pay-Per-Event + MCP-ready + `output_schema.json`, RAM 256 MB, thuần HTTP/JSON)**.

## Cấu trúc thư mục
- `shared/`: Lõi dùng chung (`runtime.mjs`, `http.mjs`, và 14 production adapters).
- `scripts/sync-shared.mjs`: Đồng bộ lõi `shared/` vào từng Actor (`npm run sync`).
- `scripts/smoke-test.mjs`: Chạy test dữ liệu thật cả 18 Actor (20 test cases) cùng lúc (`npm run test:live`).
- `scripts/generate-icons.mjs`: Sinh bộ icon `256×256` PNG 24-bit đồng bộ trong `assets/icons/`.
- `actors/`: 18 Actor độc lập, mỗi thư mục sẵn sàng build trực tiếp trên Apify Cloud.

| # | Batch | Tên Actor | Folder (`#main:...`) | Giá PPE (`apify-default-dataset-item`) |
|---|---|---|---|---|
| 1 | B1 | Greenhouse Jobs API Scraper | `actors/greenhouse-jobs-api` | `$0.0015` (`$1.50 / 1,000`) |
| 2 | B1 | Ashby Jobs & Compensation API Scraper | `actors/ashby-jobs-api` | `$0.0015` (`$1.50 / 1,000`) |
| 3 | B1 | Lever Jobs API Scraper | `actors/lever-jobs-api` | `$0.0015` (`$1.50 / 1,000`) |
| 4 | B1 | SmartRecruiters Jobs API Scraper | `actors/smartrecruiters-jobs-api` | `$0.0015` (`$1.50 / 1,000`) |
| 5 | B1 | Multi-ATS Jobs Aggregator API | `actors/multi-ats-jobs-aggregator` | `$0.0020` (`$2.00 / 1,000`) |
| 6 | B1 | Kalshi Prediction Markets & Live Odds API | `actors/kalshi-prediction-markets-api` | `$0.0020` (`$2.00 / 1,000`) |
| 7 | B2 | Polymarket Prediction Markets & Live Odds API | `actors/polymarket-markets-api` | `$0.0020` (`$2.00 / 1,000`) |
| 8 | B2 | Kalshi vs Polymarket Odds Diff & Arbitrage API | `actors/prediction-markets-odds-diff` | `$0.0030` (`$3.00 / 1,000`) |
| 9 | B2 | Luma Events & Meetups API Scraper | `actors/luma-events-api` | `$0.0025` (`$2.50 / 1,000`) |
| 10 | B2 | Substack Leaderboards & Newsletter Posts API | `actors/substack-insights-api` | `$0.0010` (`$1.00 / 1,000`) |
| 11 | B2 | Y Combinator Companies & Startup Jobs API | `actors/ycombinator-companies-jobs-api` | `$0.0020` (`$2.00 / 1,000`) |
| 12 | B2 | Remote Jobs Feed API (5 Sources Unified) | `actors/remote-jobs-feed-api` | `$0.0015` (`$1.50 / 1,000`) |
| 13 | B3 | Web-to-Markdown & AI Reader API | `actors/web-to-markdown-ai-api` | `$0.0010` (`$1.00 / 1,000`) |
| 14 | B3 | Website Email, Phone & Social Contact API | `actors/website-contact-extractor-api` | `$0.0020` (`$2.00 / 1,000`) |
| 15 | B3 | Bulk Email & Domain Deliverability Verifier | `actors/email-deliverability-verifier-api` | `$0.0008` (`$0.80 / 1,000`) |
| 16 | B3 | Google News Real-Time Headlines API | `actors/google-news-headlines-api` | `$0.0010` (`$1.00 / 1,000`) |
| 17 | B3 | Shopify Store Products & Pricing API | `actors/shopify-store-products-api` | `$0.0015` (`$1.50 / 1,000`) |
| 18 | B3 | Podcast Directory, Episodes & Host Email API | `actors/podcast-directory-episodes-api` | `$0.0020` (`$2.00 / 1,000`) |

---

## Quy trình đẩy lên Apify Store (Chỉ cần 1 repo GitHub duy nhất)

### Bước 1 — Đẩy thư mục này lên 1 repo GitHub sạch (Public hoặc Private đều được)
Tạo 1 repo tên `apify-factory` trên GitHub, sau đó trong thư mục này chạy:
```bash
git init
git add .
git commit -m "Batch 1: 6 Apify Store Actors (ATS + Kalshi)"
git branch -M main
git remote add origin https://github.com/<TEN_GITHUB>/apify-factory.git
git push -u origin main
```

### Bước 2 — Gắn từng Actor trên Apify Console (không cần lưu API token trên máy)
Vào **Apify Console → Actors → Create new → Link Git repository**, lần lượt tạo 6 Actor bằng đúng 6 đường dẫn nhánh + thư mục sau:

| # | Tên Actor | Git Repository URL (dán vào Apify Console) | Category gợi ý | Giá PPE gợi ý (`apify-default-dataset-item`) |
|---|---|---|---|---|
| 1 | Greenhouse Jobs API Scraper | `https://github.com/<TEN_GITHUB>/apify-factory.git#main:actors/greenhouse-jobs-api` | Jobs, Business | `$0.0015` / item (`$1.50` / 1,000 jobs) |
| 2 | Ashby Jobs & Compensation API Scraper | `https://github.com/<TEN_GITHUB>/apify-factory.git#main:actors/ashby-jobs-api` | Jobs, Business | `$0.0015` / item (`$1.50` / 1,000 jobs) |
| 3 | Lever Jobs API Scraper | `https://github.com/<TEN_GITHUB>/apify-factory.git#main:actors/lever-jobs-api` | Jobs, Business | `$0.0015` / item (`$1.50` / 1,000 jobs) |
| 4 | SmartRecruiters Jobs API Scraper | `https://github.com/<TEN_GITHUB>/apify-factory.git#main:actors/smartrecruiters-jobs-api` | Jobs, Business | `$0.0015` / item (`$1.50` / 1,000 jobs) |
| 5 | Multi-ATS Jobs Aggregator API | `https://github.com/<TEN_GITHUB>/apify-factory.git#main:actors/multi-ats-jobs-aggregator` | Jobs, AI | `$0.0020` / item (`$2.00` / 1,000 jobs) |
| 6 | Kalshi Prediction Markets & Live Odds API | `https://github.com/<TEN_GITHUB>/apify-factory.git#main:actors/kalshi-prediction-markets-api` | Finance, AI | `$0.0020` / item (`$2.00` / 1,000 markets) |

### Bước 3 — Build, Test & Bật kiếm tiền trên từng Actor
1. Bấm **Build** (Apify tự dùng `Dockerfile` Node 22 và tự cài `apify` trên cloud).
2. Bấm **Start** với input mặc định có sẵn → kiểm tra tab **Output / Overview** ra bảng dữ liệu sạch (`SUCCEEDED`).
3. Vào tab **Settings → Memory**: để mặc định **128 MB hoặc 256 MB** (cực nhẹ, tiết kiệm chi phí nền tảng tối đa).
4. Vào tab **Monetization**: chọn **Pay per event (PPE)** → bật giá trên sự kiện mặc định **`apify-default-dataset-item`** theo bảng trên (`apify-actor-start` để `$0` để dễ thu hút khách thử & AI Agent MCP).
5. Vào tab **Publication**: bật **Public**, điền `SEO Title` và `SEO Description` đúng từ khóa tên sàn, rồi bấm **Publish to Store**.

### Bước 4 — Bảo trì định kỳ
- Mỗi khi sửa code ở `shared/`, chạy:
  ```bash
  npm run sync
  npm run test:live
  ```
- Sau đó `git push` lên GitHub và bấm **Build** lại (hoặc bật GitHub Webhook tự động build trên Apify Console).
