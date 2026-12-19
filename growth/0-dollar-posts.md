# $0-CAC Distribution & Buyer-Hunting Kit v2.0 (100% Authentic, High-Intent Channels)

> **Core Strategy:** Stop pitching only to other scraper developers. Lead with an irresistible **free, zero-signup interactive tool + CSV** (**4,388 live remote tech & AI jobs with verified published salaries** on GitHub Pages) and target real data buyers: recruiting agencies, B2B outbound/Clay/n8n ops teams, niche job-board builders, AI agent devs, and `#hire-freelancers` buyers.

Live Assets:
- **Free Lead Magnet Web Explorer + CSV:** `https://nguyenkhoa6112000-design.github.io/apify-factory/`
- **Multi-ATS v2.0 ($2/1k, 6 ATS, 735 boards, Auto-Detect + `onlyNewJobs`):** `https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api`
- **SmartRecruiters Entry Funnel ($0.50/1k — lowest on Store):** `https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper`
- **Free n8n Zero-Duplicate Daily Workflow:** `https://nguyenkhoa6112000-design.github.io/apify-factory/n8n-multi-ats-hiring-signals.json`

---

## 1. Hacker News — `Show HN` (Highest Leverage for Paying Technical Buyers & Founders)

**URL:** `https://nguyenkhoa6112000-design.github.io/apify-factory/`

**Title:**
`Show HN: 4,388 live remote tech & AI jobs with verified salaries (direct ATS APIs, free CSV)`

**First Comment (Post immediately after submitting URL):**
```text
Hi HN — I built a static, zero-signup explorer and CSV export of 4,388 live remote tech/AI/GTM jobs that explicitly publish salary ranges across 232 companies (median published USD comp: $216.5k; 2,734 roles at $200k+; 511 AI/ML roles).

Why direct ATS APIs instead of scraping LinkedIn/Indeed?
Job aggregators have stale/ghost listings and heavy anti-bot walls. Meanwhile, Greenhouse, Ashby, Lever, SmartRecruiters, Workable, and Recruitee all expose clean public JSON endpoints directly from each company's career board — and Ashby, Lever, and Recruitee include structured compensation fields (`?includeCompensation=true` on Ashby).

Technical notes:
- Entire dataset was pulled in ~20 seconds using pure Node.js 22 `fetch()` (zero Playwright/Puppeteer, zero proxies) across 319 salary-transparent boards.
- Full CSV and filtered CSV export run directly in the browser with no email gate.
- For anyone who needs daily automated diffs (n8n/Slack/CRM hiring signals), domain-to-ATS auto-detection (`stripe.com` -> Greenhouse, `linear.app` -> Ashby, `bunq.com` -> Recruitee), or all 735 verified boards (59,000+ live jobs across 6 ATS), I also open-sourced the n8n workflow and packaged the engine as a $2/1k pure-HTTP Apify Actor (linked at the bottom of the page).

Happy to answer questions on the 6 ATS JSON schemas, salary parsing edge cases (like filtering out MX$/CA$ vs USD), or add specific companies/ATS providers!
```

---

## 2. Reddit — High-Intent Buyer & Data-Consumer Threads (Value-First, Zero Email Gate)

### A. `r/remotejobs` & `r/remotework` & `r/cscareerquestions` (Massive Organic Traffic & Shares to Recruiters)
**Title:** `I pulled 4,388 live remote tech & AI jobs with verified published salaries directly from 232 company ATS boards (free searchable table + CSV, no signup)`

**Body:**
```markdown
Got tired of ghost postings and "competitive salary" listings on job aggregators, so I wrote a script to pull directly from companies' official public ATS career endpoints (Ashby, Lever, and Recruitee) keeping only remote-eligible roles that explicitly disclose compensation.

**What's in today's live snapshot (2026-12-19):**
- **4,388 live remote jobs** across **232 companies** (OpenAI, Cohere, Harvey, Ramp, Plaid, Snowflake, ClickHouse, Temporal, Linear, Replit, n8n, PostHog, etc.)
- **Median USD published salary:** `$216,500` (`2,734` roles at `$200k+`)
- Breakdown: Engineering (`1,309`), Sales & GTM (`1,115`), AI / ML (`511`), Product & Design (`388`), Data (`135`)

Built a fast static filterable table (filter by keyword, `$100k–$300k+` salary floor, category, sort by newest or highest salary) + 1-click full or filtered CSV export — **completely free, no login, no email wall**:

https://nguyenkhoa6112000-design.github.io/apify-factory/

Every "Apply" button goes straight to the company's official ATS posting (no affiliate/tracking redirects). If you want me to refresh specific roles or add a company's board, drop it in the comments!
```

### B. `r/n8n` & `r/sales` & `r/b2bmarketing` & `r/recruiting` (Direct Paying Buyers — Outbound Ops, Agencies, Clay/n8n Users)
**Title:** `Free n8n Workflow: Auto-detect company ATS from domains & get zero-duplicate daily B2B hiring signals across 6 ATS (735 companies preloaded)`

**Body:**
```markdown
If you're tracking B2B buying intent (e.g., alert Slack/CRM whenever a target account opens "Account Executive", "RevOps", or "AI Engineer") or sourcing for recruiting clients, scraping LinkedIn breaks constantly and costs $10–$25/1k in proxies.

You can hit 6 major ATS JSON APIs directly (**Greenhouse, Ashby, Lever, SmartRecruiters, Workable, Recruitee**):
- No headless browser, no proxies, exact `publishedAt` timestamps, and structured salary bands on Ashby/Lever/Recruitee.
- **2 annoying problems solved in v2.0:**
  1. **No more slug hunting:** pass raw company domains (`stripe.com`, `linear.app`, `canva.com`, `bunq.com`) and auto-detect which ATS they run.
  2. **Zero duplicate morning alerts:** stateful `onlyNewJobs: true` uses an Apify Key-Value Store to diff against previous runs automatically.

**Free resources (no email gate):**
- Live sample explorer + CSV of **4,388 remote jobs with verified salaries**: https://nguyenkhoa6112000-design.github.io/apify-factory/
- Free n8n workflow JSON (import directly): https://nguyenkhoa6112000-design.github.io/apify-factory/n8n-multi-ats-hiring-signals.json
- Hosted pure-HTTP engine ($2/1k flat, no start fee — Apify's free $5 tier covers 2,500 jobs/mo): https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api

Also dropped our standalone **SmartRecruiters Enterprise Jobs API** (Bosch, Canva, Wise, ServiceNow, LVMH...) to **$0.50 / 1,000 jobs** if you only need enterprise SmartRecruiters feeds.

Happy to share the exact ATS JSON URLs if you prefer self-hosting the script too!
```

---

## 3. Apify Discord — `#hire-freelancers` Sniper & `#actor-showcase` v2.0 Launch

### A. `#hire-freelancers` Sniper Reply (When Someone Asks for a Job / Careers / ATS / Recruiting / Hiring-Signals Scraper)
```text
Hey! Before paying custom dev rates for a career/job scraper, check if your target companies use Greenhouse, Ashby, Lever, SmartRecruiters, Workable, or Recruitee — you can already pass their raw domains (e.g. `company.com`) into our pure-HTTP Multi-ATS v2.0 Actor and it auto-detects their ATS + extracts clean JSON with `onlyNewJobs` incremental diffing for **$2/1k jobs** (zero browser/proxy costs, $0 start fee):
https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api

(If your targets are specifically on SmartRecruiters, our standalone SmartRecruiters Actor is only **$0.50/1k**: https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper)

If you have custom non-ATS career sites or need an extra ATS added (Workday, BambooHR, Teamtailor, iCIMS), DM me your target list and I can build/extend it cleanly for you!
```

### B. `#actor-showcase` v2.0 Update (Under 1,400 chars)
```text
Shipped **v2.0** of our pure-HTTP **Greenhouse, Ashby, Lever, Workable & Multi-ATS Jobs API** — built for recruiting pipelines, B2B hiring-signal alerts, and n8n/Clay/AI agents:

What's new in v2.0:
- **6 ATS unified:** added **Workable** + **Recruitee** (with salary bands) alongside Greenhouse, Ashby, Lever & SmartRecruiters
- **Auto-detect ATS from company domains (`companyDomains`):** pass `stripe.com`, `linear.app`, `bunq.com` or `/careers` URLs — auto-probes APIs + scans career redirects/embeds
- **735 live-verified boards built in (59,000+ open jobs, 8,300+ explicit salaries)** — 6x expansion, still pure HTTP in 512MB RAM
- **Stateful `onlyNewJobs` mode (KV Store diff):** scheduled daily/hourly runs output only brand-new openings with zero duplicate alerts

Flat PPE: **$2.00 / 1k jobs** ($0 start fee, zero proxy overhead).
Bonus: dropped our standalone **SmartRecruiters Enterprise Jobs API** to **$0.50 / 1k** (lowest enterprise rate on Store): https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper

Free live sample dataset (4,388 remote jobs with verified salaries + instant CSV):
https://nguyenkhoa6112000-design.github.io/apify-factory/

Actor v2.0:
https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api
```

---

## 4. High-Intent Google Search Queries to Snipe Live Buyers Daily (5 min/day)
Run these in Google (`Tools -> Past week`):
1. `site:reddit.com ("scrape greenhouse" OR "greenhouse api" OR "ashby jobs" OR "lever api" OR "workable api" OR "recruitee api")`
2. `site:reddit.com/r/n8n ("job board" OR "hiring signals" OR "scrape jobs" OR "careers page")`
3. `site:reddit.com/r/webscraping ("career page" OR "job scraper" OR "ats" OR "smartrecruiters")`
4. `site:reddit.com/r/sales OR site:reddit.com/r/recruiting ("hiring signals" OR "track job postings" OR "clay" "job")`
5. `site:community.n8n.io ("jobs" OR "hiring" OR "scrape" "careers")`
