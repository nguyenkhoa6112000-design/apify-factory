# Apify Factory — Batch #1 (6 Production Actors)

Monorepo sản xuất và bảo trì Actor chuẩn **Apify Store (Pay-Per-Event + MCP-ready, RAM 128 MB, thuần HTTP/JSON)**.

## Cấu trúc thư mục
- `shared/`: Lõi dùng chung (`runtime.mjs`, `http.mjs`, `ats-adapters.mjs`, `kalshi-adapter.mjs`).
- `scripts/sync-shared.mjs`: Đồng bộ lõi `shared/` vào từng Actor (`npm run sync`).
- `scripts/smoke-test.mjs`: Chạy test dữ liệu thật cả 6 Actor cùng lúc (`npm run test:live`).
- `actors/`: 6 Actor độc lập, mỗi thư mục sẵn sàng build trực tiếp trên Apify Cloud:
  1. `greenhouse-jobs-api`
  2. `ashby-jobs-api`
  3. `lever-jobs-api`
  4. `smartrecruiters-jobs-api`
  5. `multi-ats-jobs-aggregator`
  6. `kalshi-prediction-markets-api`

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
