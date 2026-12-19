# 3 High-Intent Google SEO Articles (Ready for Dev.to & Hashnode)

---

## Article 1 — Dev.to / Hashnode (Targets: "auto detect company ATS from domain", "Workable Recruitee Greenhouse Ashby API")

**Title:**
`How to Auto-Detect Any Company's ATS From Its Domain & Scrape 6 Public Job APIs (Zero Proxies)`

**Tags:** `webscraping`, `api`, `javascript`, `n8n`

**Body:**
```markdown
If you build B2B hiring-signal pipelines (Clay, n8n, HubSpot), recruiting tools, or niche job boards, you quickly run into two painful bottlenecks:

1. **Scraping LinkedIn/Indeed breaks constantly** and burns $10–$25/1k in residential proxies.
2. **Hitting ATS JSON APIs directly is way cleaner — until you have 500 target domains** (`stripe.com`, `linear.app`, `canva.com`, `bunq.com`) and don't know which ATS each company runs or what their board slug is.

Here is the exact engineering pattern to **auto-detect which of the 6 major ATS platforms a company uses** from its domain alone — using pure Node.js 22 `fetch()` with zero headless browsers.

## The 6 Unauthenticated Public ATS JSON Endpoints

All 6 platforms expose official public JSON endpoints directly from company career pages:

```bash
# 1. Greenhouse
curl "https://boards-api.greenhouse.io/v1/boards/stripe/jobs?content=true"

# 2. Ashby (includes explicit salary bands!)
curl "https://api.ashbyhq.com/posting-api/job-board/openai?includeCompensation=true"

# 3. Lever (includes salaryRange when published)
curl "https://api.lever.co/v0/postings/palantir?mode=json"

# 4. SmartRecruiters (paginated global enterprises)
curl "https://api.smartrecruiters.com/v1/companies/Canva/postings?limit=100&offset=0"

# 5. Workable (widget v1 GET + v3 POST fallback; space requests ~350ms to avoid 429)
curl "https://apply.workable.com/api/v1/widget/accounts/huggingface?details=true"

# 6. Recruitee (includes structured salary.{min,max,currency,period} + remote/hybrid flags!)
curl "https://bunq.recruitee.com/api/offers/"
```

## 3-Stage Domain-to-ATS Auto-Detection Algorithm

Given a raw domain like `linear.app` or `bunq.com`:

1. **Direct ATS URL Extraction (0 extra requests):** Check if the input already matches `boards.greenhouse.io/{slug}`, `jobs.ashbyhq.com/{slug}`, `jobs.lever.co/{slug}`, `jobs.smartrecruiters.com/{slug}`, `apply.workable.com/{slug}`, or `{slug}.recruitee.com`.
2. **Fast Parallel Slug Probe (~300ms):** Derive candidate stems from the hostname (`stripe.com` → `stripe`, `scale.ai` → `scale` / `scaleai`) and probe all 6 JSON endpoints in parallel with a 5-second timeout. Pick the live hit with the highest active posting count.
3. **Career Page Redirect & Embed Scan Fallback:** If the company uses a non-obvious board slug (e.g., `anduril.com` → `andurilindustries` or Greenhouse embed script `boards.greenhouse.io/embed/job_board/js?for=<slug>`), fetch `/careers`, `/jobs`, `careers.<domain>`, and `jobs.<domain>`, inspect `finalUrl` redirects and embedded script/iframe URLs, then verify the discovered slug against the JSON API.

## Production Traps We Hit (So You Don't Have To)

- **Workable IP Rate Limiting (`429`):** Firing 20+ concurrent requests at `apply.workable.com` triggers instant 429 blocks. Serialize Workable requests with ~350ms spacing and fall back to `POST /api/v3/accounts/{slug}/jobs`.
- **Ashby Mixed Currencies (`MX$` / `CA$` vs USD `$`):** Ashby's compensation string mixes Mexican Pesos (`MX$900K`) and Canadian Dollars (`CA$161K`) with US Dollars (`$850K – $1.1M`). Never match bare `$` without rejecting prefixed currency letters!
- **Stateful Duplicate Alerts:** Daily cron jobs will spam Slack/CRM with the same roles unless you persist seen `ats:companySlug:jobId` keys in a KV store (`onlyNewJobs`).

## Try It Live Free (4,388 Remote Jobs With Verified Salaries)

We ran this exact pipeline across **319 salary-transparent boards** (auto-updated daily via GitHub Actions) and published a **free, zero-signup searchable web table + CSV export**:

- **Live Remote Tech & AI Salary Explorer (4,388 live roles, median `$217k`):** https://nguyenkhoa6112000-design.github.io/apify-factory/
- **Free n8n Zero-Duplicate Domain Monitor Workflow JSON:** https://nguyenkhoa6112000-design.github.io/apify-factory/n8n-multi-ats-hiring-signals.json

If you don't want to maintain all 6 normalizers, Workable throttling, and a 735-company live-verified directory yourself, I packaged the exact engine as lightweight pure-HTTP Apify Actors (512 MB RAM, zero proxies):

- **All 6 ATS + 735 Boards + Domain Auto-Detect + `onlyNewJobs` KV Diff (`$2.00/1k`):** [Greenhouse, Ashby, Lever, Workable & Multi-ATS Jobs API](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api) — [See Live 2-Second 5-Domain Auto-Detect Run](https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api/examples/auto-detect-ats-scrape-jobs-from-domains-zero-slugs-needed)
- **Ashby AI Startups & Salaries (`$0.90/1k`):** [Ashby Jobs & Salaries API Scraper](https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper)
- **SmartRecruiters Global Enterprises (`$0.50/1k`):** [SmartRecruiters Jobs API Scraper](https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper)

Drop a comment if you want Workday, BambooHR, or Teamtailor mapped next!
```

---

## Article 2 — Dev.to / Hashnode (Data Story SEO: "remote AI engineer salary data 2026 CSV")

**Title:**
`We Pulled 4,388 Live Remote Tech & AI Jobs With Published Salaries Straight From 232 Company ATS APIs (Free CSV + Findings)`

**Tags:** `data`, `ai`, `career`, `opensource`

**Body:**
```markdown
Instead of trusting self-reported salary surveys or stale job boards, we queried **319 salary-transparent company ATS JSON boards** (Ashby, Lever, and Recruitee) directly via pure HTTP `fetch()` in 20 seconds and filtered down to **remote-eligible roles with explicit published compensation**.

## Key Findings (Live Snapshot — Auto-Updated Daily)

- **4,388 live remote jobs** with explicit compensation across **232 companies** (OpenAI, Cohere, Harvey, Ramp, Plaid, Snowflake, ClickHouse, Temporal, Baseten, Fireworks, Linear, Replit, n8n, PostHog, Wayve, etc.)
- **3,730 USD-denominated annual ranges** with a **median midpoint of `$216,500`**
- **2,734 roles paying `$200,000+`**
- **Role breakdown:**
  - Engineering: **1,309**
  - Sales & GTM: **1,115**
  - AI / ML: **511**
  - Operations & Other: **930**
  - Product & Design: **388**
  - Data: **135**
- **Top verified published USD bands:**
  - OpenAI — Software Engineer, Workload Validation: **`$850K – $1.1M`**
  - Cohere — VP of Services, Customer Success & Support: **`$570K – $675K • Offers Equity`**
  - Ramp — Manager, Account Executive, Strategic: **`$520K – $620K • Offers Equity`**
  - Wayve — Distinguished Software Architect: **`$500K – $600K • Offers Equity`**

## Browse & Export Free (No Signup, Auto-Refreshed Daily)

We built a fast static explorer hosted on GitHub Pages that refreshes automatically every morning at 06:00 UTC:
- **Interactive Search & Filter + Full/Filtered CSV Export:** https://nguyenkhoa6112000-design.github.io/apify-factory/
- **Open-Source Generator & Daily n8n Workflow:** https://github.com/nguyenkhoa6112000-design/apify-factory

## Automating Live Feeds in Your Own App / n8n / AI Agent

If you want to pull live salary feeds programmatically (or monitor all **735 verified boards / 59,000+ live jobs** across 6 ATS with `onlyNewJobs` daily diffing):
- **Multi-ATS Jobs API v2.0 (`$2/1k`, 6 ATS, 735 boards):** https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api
- **Ashby Jobs & Salaries API (`$0.90/1k`, 48 flagship AI startups):** https://apify.com/fastdata-studio/ashby-jobs-compensation-api-scraper
```

---

## Article 3 — Dev.to / Hashnode (Long-Tail SEO: "scrape SmartRecruiters API jobs enterprise")

**Title:**
`How to Extract Enterprise Jobs From SmartRecruiters JSON API (Bosch, Canva, Wise, ServiceNow, LVMH) in 128MB RAM`

**Tags:** `webscraping`, `api`, `node`, `automation`

**Body:**
```markdown
Many Fortune 500 and global enterprise companies — including **Bosch, Canva, Wise, ServiceNow, LVMH, Eurofins, SGS, Veolia, Red Bull, Delivery Hero, Sixt, and Thales** — host their careers on SmartRecruiters.

You don't need Puppeteer, Playwright, or residential proxies to track their open positions. SmartRecruiters exposes a clean, paginated public JSON endpoint:

```bash
curl "https://api.smartrecruiters.com/v1/companies/Canva/postings?limit=100&offset=0"
```

## Key Fields Returned Per Posting
- `id`, `name` (role title), `company.name`
- `location.city`, `location.region`, `location.country`, `location.remote`, `location.hybrid`
- `department.label`, `function.label`, `experienceLevel.label`, `typeOfEmployment.label`
- `releasedDate` (exact ISO timestamp — ideal for daily `postedWithinDays: 1` monitoring!)

## Pagination Gotcha
Keep incrementing `offset += content.length` until `offset >= totalFound` or `content.length === 0`. Note that SmartRecruiters company identifiers are case-sensitive in some URLs (e.g., `BoschGroup`, `ServiceNow`, `Ubisoft2`).

## Plug-and-Play Hosted Option (`$0.50 / 1,000 jobs`)
If you want normalized JSON output, keyword/location/remote/recency filtering, and ready-made n8n/MCP integration without maintaining pagination code, we host a pure-HTTP SmartRecruiters Actor at **`$0.50 / 1,000 jobs`** (no Actor Start fee — Apify's free `$5` monthly credit covers up to **10,000 enterprise jobs**):

- **Live 1-Click Example (150 roles across 7 enterprises in 3 seconds):** https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper/examples/enterprise-jobs-0-50-1k-canva-wise-bosch-servicenow
- **Actor Page:** https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper
- **Free n8n Daily Enterprise Monitor Template:** https://github.com/nguyenkhoa6112000-design/apify-factory/blob/main/growth/n8n-smartrecruiters-enterprise.json
```
