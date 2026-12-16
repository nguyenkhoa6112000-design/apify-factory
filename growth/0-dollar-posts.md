# $0-CAC Distribution Kit — Authentic Dev Posts & Help-First Templates

> **Golden Rule:** Never drop bare promo links. Every post gives real standalone value (working JSON endpoints, benchmark numbers, or free n8n workflow JSON) and positions the Apify Actor as the fast, $1.50–$2/1k hosted option.

---

## 1. Apify Official Discord (`#actor-showcase` / Creator channels) — FASTEST TO FIRST PAID USER

> **Why here first:** 100% of readers already have Apify accounts (many on Starter/Scale paid plans). Goal: get 3–5 builders to test and give feedback.

```text
Hey builders — just shipped v1.1 of a pure-HTTP Multi-ATS Jobs Aggregator API (Greenhouse, Ashby, Lever, SmartRecruiters) built for recruiting, B2B hiring-signal alerts, and n8n/Make/Clay workflows.

Pricing is flat: **$2.00 per 1,000 jobs** (no Actor Start fee, no browser/proxy overhead, $0 on empty/skipped boards; single-ATS scrapers are $1.50/1k).

Built on Node.js 22 direct public JSON APIs (no Playwright/Puppeteer, 512 MB RAM). What it does out of the box:
- **123 live-verified company boards built in (28,000+ open jobs)** — search by keyword, location, remote, or posting date with zero slug hunting, or pass your own custom slugs/URLs
- **Structured compensation filter (`hasSalaryOnly`)** — pulls explicit salary/equity tiers (e.g. OpenAI, Harvey, Fireworks, Ramp, Benchling) with 100% normalized columns
- **Daily hiring-signal mode (`postedWithinDays` + `sortBy: "newest"`)** — drop straight into a daily n8n / Slack / CRM outbound pipeline
- **1 unified JSON schema** across all 4 ATS platforms (`ats`, `companyName`, `title`, `department`, `location`, `workplaceType`, `compensation`, `publishedAt`, `jobUrl`, `applyUrl`)

Recent live Apify Cloud runs (512 MB):
- 123 verified boards (AI & ML roles, last 7 days): **123/123 boards ok in 5s**
- Remote tech & AI jobs with explicit salaries: **58/58 boards ok, 1,669 matched jobs (100% compensation fill)**

You can inspect live sample datasets & 1-click examples before spending anything:
- Remote + Published Salaries: https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api/examples/remote-tech-ai-jobs-with-published-salaries
- Daily AI & LLM Engineer Feed: https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api/examples/daily-ai-llm-engineer-jobs-feed-123-tech-companies

Actor:
https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api

If you test it in your workflow and want another ATS (Workday, Workable, Teamtailor) or a specific company preset added, ping me and I'll add it fast!
```

---

## 2. n8n Community (`Show & Tell`) + n8n Templates Marketplace

**Title:**
`Free n8n Workflow: Daily B2B Hiring Signals & AI Job Alerts across 123 Tech Companies (Greenhouse, Ashby, Lever, SmartRecruiters)`

**Body:**
```markdown
If you're doing B2B outbound (tracking when target accounts hire "Account Executive", "VP Sales", or "AI Engineer") or running a niche job board, scraping LinkedIn/Indeed breaks constantly and burns residential proxies.

Instead, most tech/AI/fintech companies publish clean public JSON endpoints on **Greenhouse, Ashby, Lever, and SmartRecruiters** — including explicit salary bands (on Ashby/Lever) and exact posting timestamps.

I put together a lightweight daily n8n workflow that:
1. Triggers every morning at 08:00
2. Queries **123 pre-verified company boards (28,000+ live jobs)** in a single HTTP request (filtered to `postedWithinDays: 1` + your target keywords, sorted newest-first)
3. Formats a clean daily digest ready for Slack, Telegram, Discord, or Google Sheets/HubSpot

**Cost:** Uses direct HTTP JSON APIs (no headless browser, zero residential proxies) — ~$0.20 per 100 daily hiring signals via Apify PPE ($2/1k), easily fits inside Apify's free $5/mo tier for testing.

**How to use:**
- Import the attached workflow JSON (`n8n-multi-ats-hiring-signals.json`)
- Open the HTTP Request node and add your Apify Bearer token
- Change `searchQuery` (e.g., `AI Engineer, LLM` or `Account Executive, RevOps`) and `companyPreset` (`all-verified-123`, `top-ai-tech`, `ai-devtools`, `fintech-saas`, `enterprise-global`, or `custom`)

Hosted engine link: https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api

Happy to customize the workflow if you want an extra AI-scoring step (OpenAI/Claude) before sending to Slack!
```

---

## 3. Dev.to / Hashnode SEO Article (Ranks on Google in 24–72h for ATS API Keywords)

**Title:**
`How to Scrape 28,000+ Live Tech Jobs & Salaries Without Proxies (Greenhouse, Ashby, Lever & SmartRecruiters JSON APIs)`

**Tags:** `webscraping`, `api`, `n8n`, `javascript`

**Body:**
```markdown
Most job-scraping tutorials start by spinning up Playwright + residential proxies against LinkedIn or Indeed — only to hit CAPTCHAs, IP bans, and $10–$50/1k scraping bills.

There is a much cleaner engineering route: **skip the aggregators and query the underlying Applicant Tracking Systems (ATS) directly.**

Thousands of tech, AI, fintech, and enterprise companies expose official, public, unauthenticated JSON endpoints for their career pages. No login, no headless browser, no proxies, and far cleaner fields (including salary bands on Ashby and Lever).

## The 4 Public ATS JSON Endpoints

### 1. Greenhouse
```bash
curl "https://boards-api.greenhouse.io/v1/boards/stripe/jobs?content=true"
```
Returns `id`, `title`, `location.name`, `departments`, `first_published`, `updated_at`, `absolute_url`, and HTML `content`.

### 2. Ashby (Best for AI Startups + Published Salaries)
```bash
curl "https://api.ashbyhq.com/posting-api/job-board/openai?includeCompensation=true"
```
Passing `?includeCompensation=true` returns structured `compensationTierSummary` ranges alongside `isRemote`, `workplaceType`, `department`, `team`, and `publishedAt`.

### 3. Lever
```bash
curl "https://api.lever.co/v0/postings/palantir?mode=json"
```
Returns `text` (title), `categories` (department, team, location, commitment), `workplaceType`, `salaryRange`, and `createdAt`.

### 4. SmartRecruiters (Global Enterprises)
```bash
curl "https://api.smartrecruiters.com/v1/companies/Canva/postings?limit=100&offset=0"
```
Paginated via `offset`/`limit` with `releasedDate`, `experienceLevel`, `location.remote`, and `location.hybrid`.

## The Annoying Part: Schema Normalization & Maintenance
Each ATS uses completely different field names, date formats (ISO vs Unix ms), pagination rules, and remote flags. Maintaining a clean list of verified active company slugs also takes work as companies switch ATS providers.

## Normalized Multi-ATS Feed (1-Click Hosted Option)
If you want all 4 ATS platforms merged into one unified JSON schema — with **123 live-verified company boards (28,000+ open jobs)** pre-loaded for zero-config keyword search, plus `remoteOnly`, `hasSalaryOnly`, and `postedWithinDays` filters for daily n8n/MCP monitoring — I packaged the direct HTTP adapters as lightweight pure-HTTP Apify Actors:

- **All 4 ATS Unified ($2/1k):** [Multi-ATS Jobs Aggregator API](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api)
- **Single-ATS Scrapers ($1.50/1k):** [Greenhouse](https://apify.com/fastdata-studio/greenhouse-jobs-api-scraper) · [Ashby + Salaries](https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper) · [Lever](https://apify.com/fastdata-studio/lever-jobs-api-scraper) · [SmartRecruiters](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper)

### Benchmark Comparison
| Approach | Compute / Proxy Overhead | Typical Cost per 1,000 Jobs | Schema |
|---|---|---|---|
| Browser scraping LinkedIn/Indeed | High (Playwright + residential proxy) | $8 – $25+ | Fragile HTML selectors |
| Direct ATS JSON APIs | Minimal (pure HTTP fetch, 256–512 MB, no browser) | $1.50 – $2.00 | Official structured JSON |

### Example Daily Hiring-Signal Payload (n8n / API)
```json
{
  "companyPreset": "all-verified-123",
  "searchQuery": "AI Engineer, Machine Learning",
  "postedWithinDays": 1,
  "sortBy": "newest",
  "maxItems": 100
}
```

Drop a comment if there's another public ATS endpoint (Workable, Recruitee, Pinpoint) you want mapped next!
```

---

## 4. Reddit "Help-First" Sniper Strategy (5–10× Higher CTR, Zero Ban Risk)

### Step A — Find live threads where people are asking RIGHT NOW (paste into Google)
1. `site:reddit.com/r/webscraping ("greenhouse" OR "ashby" OR "lever" OR "job board")` *(Tools -> Past month)*
2. `site:reddit.com/r/n8n ("job" OR "hiring" OR "scrape jobs" OR "career")` *(Tools -> Past month)*
3. `site:reddit.com/r/apify ("jobs" OR "greenhouse" OR "linkedin" OR "scraper")` *(Tools -> Past month)*
4. `site:reddit.com/r/recruiting OR site:reddit.com/r/sales ("hiring signals" OR "job postings" OR "scrape jobs")` *(Tools -> Past month)*

### Step B — Reply Template 1 (Someone struggling with LinkedIn/Indeed blocks)
```text
Quick tip that saves a ton of proxy headache: if you're targeting tech/startup/enterprise roles, don't fight LinkedIn/Indeed anti-bot walls — hit their ATS JSON APIs directly.

Most companies on Greenhouse, Ashby, Lever, and SmartRecruiters expose clean public JSON endpoints:
- Greenhouse: `https://boards-api.greenhouse.io/v1/boards/{company}/jobs`
- Ashby (with salaries): `https://api.ashbyhq.com/posting-api/job-board/{company}?includeCompensation=true`
- Lever: `https://api.lever.co/v0/postings/{company}?mode=json`
- SmartRecruiters: `https://api.smartrecruiters.com/v1/companies/{company}/postings`

Zero headless browser needed. If you don't want to write the normalizer/rate-limiter yourself, I also wrapped all 4 (with 123 verified company boards preloaded for keyword search) as a lightweight Apify actor at $2/1k jobs: https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api — happy to share the n8n JSON workflow too if you're automating daily alerts.
```

### Step C — Reply Template 2 (Someone building an n8n / AI job-matching / B2B lead-gen agent)
```text
For n8n hiring-signal / job-alert workflows, pulling straight from company ATS JSON APIs (Greenhouse/Ashby/Lever/SmartRecruiters) is way more reliable than scraping job aggregators because you get exact `publishedAt` timestamps and Ashby salary tiers cleanly.

You can hit it with a single n8n HTTP Request node using `postedWithinDays: 1` and `sortBy: "newest"` so every morning run only pulls brand-new openings. If helpful, I have a hosted Multi-ATS actor with 123 tech/AI companies pre-verified (or custom slugs) here: https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api ($2/1k, works inside Apify's free credit for testing).
```

### Step D — Original Post for `r/apify` (Allowed & Welcomed)
**Title:** `Built a 123-company Multi-ATS Jobs API (Greenhouse, Ashby, Lever, SmartRecruiters) running on pure HTTP — zero browsers/proxies, looking for feedback`
**Body:** *(Use the exact Apify Official Discord copy above + ask which ATS to add next!)*
