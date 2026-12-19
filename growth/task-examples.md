# Published Task Examples v2.0 (0 Publish Slots Used — Extra Indexed Landing Pages on Apify Store & Google)

> **Why this works:** Apify allows up to **10 Published Task Examples per Actor** without consuming Actor publication slots. Each published Task gets its own dedicated Store landing page indexed by Google & AI agents, pre-filled so visitors click **1 button** to see live jobs immediately.

---

### Task 1 — On `#5 Greenhouse, Ashby, Lever, Workable & Multi-ATS Jobs API`
- **Task Title:** `Daily AI & LLM Engineer Jobs Feed (735 Verified Boards, 6 ATS)`
- **Description:** `Pull fresh AI Engineer, Machine Learning, and LLM openings posted in the last 7 days across 735 live-verified Greenhouse, Ashby, Lever, SmartRecruiters, Workable, and Recruitee boards. Sorted newest-first, pure HTTP, $2/1k.`
- **Input JSON:**
```json
{
  "companyPreset": "all-verified-735",
  "searchQuery": "AI Engineer, Machine Learning, LLM",
  "excludeKeywords": ["Intern", "Internship"],
  "postedWithinDays": 7,
  "sortBy": "newest",
  "maxItems": 100
}
```

### Task 2 — On `#5 Greenhouse, Ashby, Lever, Workable & Multi-ATS Jobs API`
- **Task Title:** `Remote Tech & AI Jobs With Published Salaries (319 Salary Boards)`
- **Description:** `Extract remote engineering, AI, product, and GTM roles with explicit published salary bands across 319 live-verified Ashby, Lever, and Recruitee boards. Direct ATS JSON APIs, 100% compensation fill.`
- **Input JSON:**
```json
{
  "companyPreset": "salary-transparent",
  "remoteOnly": true,
  "hasSalaryOnly": true,
  "sortBy": "newest",
  "maxItems": 200
}
```

### Task 3 — On `#5 Greenhouse, Ashby, Lever, Workable & Multi-ATS Jobs API`
- **Task Title:** `B2B Sales & GTM Hiring Signals Across 735 Companies (Last 7 Days)`
- **Description:** `Track fresh Account Executive, SDR, RevOps, and Head of Sales job postings across 735 high-growth tech, AI, and fintech companies to spot outbound B2B buying intent.`
- **Input JSON:**
```json
{
  "companyPreset": "all-verified-735",
  "searchQuery": "Account Executive, Sales, Revenue Operations, SDR",
  "excludeKeywords": ["Intern", "Internship"],
  "postedWithinDays": 7,
  "sortBy": "newest",
  "maxItems": 100
}
```

### Task 4 — On `#5 Greenhouse, Ashby, Lever, Workable & Multi-ATS Jobs API` *(NEW v2.0 Killer Showcase!)*
- **Task Title:** `Auto-Detect ATS & Scrape Jobs From Company Domains (Zero Slugs Needed)`
- **Description:** `Pass any list of target company domains (stripe.com, linear.app, palantir.com, canva.com, bunq.com, huggingface.co) — automatically detects Greenhouse, Ashby, Lever, SmartRecruiters, Workable, or Recruitee and extracts live jobs in 1 clean JSON schema.`
- **Input JSON:**
```json
{
  "companyPreset": "custom",
  "companyDomains": [
    "stripe.com",
    "linear.app",
    "palantir.com",
    "canva.com",
    "bunq.com",
    "https://www.anduril.com/careers"
  ],
  "maxItems": 100
}
```

### Task 5 — On `#4 SmartRecruiters Jobs API Scraper ($0.50/1k Entry Funnel!)`
- **Task Title:** `Global Enterprise Jobs Scraper ($0.50/1k — Canva, Wise, Bosch, ServiceNow, LVMH)`
- **Description:** `Lowest-cost enterprise job feed on Apify Store ($0.50 per 1,000 jobs, no start fee). Pull live open positions from Bosch, Canva, Wise, ServiceNow, LVMH, Eurofins, and Thales via direct SmartRecruiters JSON API.`
- **Input JSON:**
```json
{
  "companies": ["Canva", "Wise", "ServiceNow", "BoschGroup", "LVMH", "Eurofins", "Thales"],
  "keywords": ["engineer", "data", "product", "sales"],
  "postedWithinDays": 14,
  "maxItems": 150
}
```

### Task 6 — On `#2 Ashby Jobs & Compensation API Scraper`
- **Task Title:** `Frontier AI Startup Jobs & Salary Bands (OpenAI, Perplexity, Cognition, Harvey)`
- **Description:** `Scrape live open roles and explicit compensation tiers from top AI startups hosted on Ashby (OpenAI, Perplexity, Cognition, Harvey, ElevenLabs, Cohere, LangChain, Linear, n8n, Supabase).`
- **Input JSON:**
```json
{
  "companies": ["openai", "perplexity", "cognition", "harvey", "elevenlabs", "cohere", "langchain", "linear", "n8n", "supabase"],
  "remoteOnly": false,
  "postedWithinDays": 14,
  "includeDescription": false,
  "maxItems": 150
}
```

### Task 7 — On `#1 Greenhouse Jobs API Scraper`
- **Task Title:** `Top Tech Unicorn Jobs Scraper (Stripe, Anthropic, Databricks, Figma, Vercel)`
- **Description:** `Extract structured live job listings from Stripe, Anthropic, Databricks, Figma, Vercel, Cloudflare, Scale AI, and Airbnb via direct Greenhouse JSON API — zero headless browsers, $1.50/1k.`
- **Input JSON:**
```json
{
  "companies": ["stripe", "anthropic", "databricks", "figma", "vercel", "cloudflare", "scaleai", "airbnb"],
  "keywords": ["engineer", "product", "data"],
  "remoteOnly": false,
  "postedWithinDays": 14,
  "includeDescription": false,
  "maxItems": 150
}
```
