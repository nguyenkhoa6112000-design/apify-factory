# 5 Published Task Examples (0 Publish Slots Used — Extra Indexed Pages on Apify Store & Google)

> **Why this works:** Apify allows up to **10 Published Task Examples per Actor** without consuming Actor publication slots. Each published Task gets its own dedicated Store landing page indexed by Google & AI agents, pre-filled so visitors click **1 button** to get live jobs immediately.

## How to create each Task Example on Apify Console (~30 seconds each)
1. Open the Actor in Apify Console -> click **`Saved tasks`** (or **`Create task`** from the top-right `...` menu on the Actor page).
2. Name the Task with the exact **Task Title** below.
3. Switch Input tab to **JSON**, paste the **Input JSON**, click **`Save & Start`** (make sure 1 run succeeds green!).
4. Open the Task's **`Publication` / `Share` / `Publish as example`** toggle -> paste the **Description** -> **`Publish`**.

---

### Task 1 — On `#5 Multi-ATS Jobs Aggregator API` *(rebuild `#5` first!)*
- **Task Title:** `Daily AI & LLM Engineer Jobs Feed (123 Verified Tech Companies)`
- **Description:** `Pull fresh AI Engineer, Machine Learning, and LLM openings posted in the last 7 days across 123 live Greenhouse, Ashby, Lever, and SmartRecruiters company boards. Sorted newest-first, no login or proxy required.`
- **Input JSON:**
```json
{
  "companyPreset": "all-verified-123",
  "searchQuery": "AI Engineer, Machine Learning, LLM",
  "excludeKeywords": ["Intern", "Internship"],
  "postedWithinDays": 7,
  "sortBy": "newest",
  "maxItems": 100
}
```

### Task 2 — On `#5 Multi-ATS Jobs Aggregator API`
- **Task Title:** `Remote Tech & AI Jobs With Published Salaries`
- **Description:** `Find remote engineering, product, and GTM jobs that explicitly publish salary/compensation ranges across 123 verified tech & AI companies. Direct ATS JSON APIs, $2/1k jobs.`
- **Input JSON:**
```json
{
  "companyPreset": "all-verified-123",
  "remoteOnly": true,
  "hasSalaryOnly": true,
  "sortBy": "newest",
  "maxItems": 150
}
```

### Task 3 — On `#5 Multi-ATS Jobs Aggregator API`
- **Task Title:** `B2B Sales & GTM Hiring Signals (Last 7 Days)`
- **Description:** `Track fresh Account Executive, SDR, RevOps, and Head of Sales job postings across 123 high-growth tech & fintech companies to spot outbound B2B buying intent.`
- **Input JSON:**
```json
{
  "companyPreset": "all-verified-123",
  "searchQuery": "Account Executive, Sales, Revenue Operations, SDR",
  "excludeKeywords": ["Intern", "Internship"],
  "postedWithinDays": 7,
  "sortBy": "newest",
  "maxItems": 100
}
```

### Task 4 — On `#2 Ashby Jobs & Compensation API Scraper`
- **Task Title:** `Frontier AI Startup Jobs & Salary Bands (OpenAI, Perplexity, Cognition, ElevenLabs)`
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

### Task 5 — On `#1 Greenhouse Jobs API Scraper`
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
