/**
 * B2B Tech-Stack Detection & Company Hiring-Intent Scoring Engine (v3.0)
 * Pure JS, zero dependencies — turns raw ATS postings into TheirStack-grade
 * B2B buying signals, tech-stack intelligence, and hiring-velocity scores.
 */

export const TECH_STACK_RULES = [
    // CRM, Marketing & GTM
    ['Salesforce', /\b(salesforce|sfdc|apex\s+triggers?)\b/i],
    ['HubSpot', /\bhubspot\b/i],
    ['Marketo', /\bmarketo\b/i],
    ['Outreach', /\boutreach\.io\b/i],
    ['Salesloft', /\bsalesloft\b/i],
    ['Gong', /\bgong\.io\b|\bgong\s+(revenue|engage|forecast)\b/i],
    ['Clay', /\bclay\.com\b|\bclay\s+(enrichment|tables?|workflows?|gtm)\b/i],
    ['Apollo.io', /\bapollo\.io\b/i],
    ['ZoomInfo', /\bzoominfo\b/i],
    ['6sense', /\b6sense\b/i],
    ['Zendesk', /\bzendesk\b/i],
    ['Intercom', /\bintercom\b/i],
    ['Braze', /\bbraze\b/i],
    ['Iterable', /\biterable\b/i],
    ['Segment', /\bsegment\.io\b|\btwilio\s+segment\b|\bsegment\s+cdp\b/i],
    ['Amplitude', /\bamplitude\b/i],
    ['Mixpanel', /\bmixpanel\b/i],
    ['PostHog', /\bposthog\b/i],

    // Data, Warehouses & Analytics
    ['Snowflake', /\bsnowflake\b/i],
    ['Databricks', /\bdatabricks\b/i],
    ['BigQuery', /\bbigquery\b/i],
    ['Redshift', /\bredshift\b/i],
    ['dbt', /\bdbt\s*(core|cloud|models?|labs)?\b/i],
    ['Airflow', /\b(apache\s+)?airflow\b/i],
    ['Fivetran', /\bfivetran\b/i],
    ['Kafka', /\b(apache\s+)?kafka\b/i],
    ['Spark', /\b(apache\s+|py)?spark\b/i],
    ['Looker', /\blooker\b/i],
    ['Tableau', /\btableau\b/i],
    ['Power BI', /\bpower\s*bi\b/i],
    ['ClickHouse', /\bclickhouse\b/i],
    ['PostgreSQL', /\bpostgres(ql)?\b/i],
    ['MongoDB', /\bmongodb\b/i],
    ['Redis', /\bredis\b/i],
    ['Elasticsearch', /\belasticsearch\b/i],
    ['Pinecone', /\bpinecone\b/i],

    // Cloud, Infra, Security & Observability
    ['AWS', /\b(aws|amazon\s+web\s+services)\b/i],
    ['GCP', /\b(gcp|google\s+cloud(\s+platform)?)\b/i],
    ['Azure', /\b(microsoft\s+)?azure\b/i],
    ['Kubernetes', /\b(kubernetes|k8s)\b/i],
    ['Terraform', /\bterraform\b/i],
    ['Docker', /\bdocker\b/i],
    ['Datadog', /\bdatadog\b/i],
    ['Cloudflare', /\bcloudflare\b/i],
    ['GitHub Actions', /\bgithub\s+actions\b/i],
    ['Okta', /\bokta\b/i],
    ['Auth0', /\bauth0\b/i],
    ['Vercel', /\bvercel\b/i],
    ['Supabase', /\bsupabase\b/i],
    ['Sentry', /\bsentry\b/i],
    ['Grafana', /\bgrafana\b/i],

    // AI / ML / LLM
    ['PyTorch', /\bpytorch\b/i],
    ['TensorFlow', /\btensorflow\b/i],
    ['LangChain', /\blangchain\b/i],
    ['OpenAI', /\bopenai\b/i],
    ['Anthropic', /\banthropic\b|\bclaude\s+(code|api|models?)\b/i],
    ['Hugging Face', /\bhugging\s*face\b/i],
    ['CUDA', /\bcuda\b/i],
    ['vLLM', /\bvllm\b/i],
    ['RAG', /\brag\s+(pipelines?|systems?|architecture)\b|\bretrieval[- ]augmented\b/i],
    ['MCP', /\bmodel\s+context\s+protocol\b|\bmcp\s+(servers?|tools?)\b/i],

    // Payments, ERP, Automation & Collaboration
    ['Stripe', /\bstripe\s+(api|billing|connect|payments?)\b/i],
    ['Shopify', /\bshopify\b/i],
    ['NetSuite', /\bnetsuite\b/i],
    ['Workday', /\bworkday\s+(hcm|financials|integrations?|studio)\b/i],
    ['SAP', /\bsap\s+(s\/4hana|erp|hana|fico|abap)\b/i],
    ['Rippling', /\brippling\b/i],
    ['n8n', /\bn8n\b/i],
    ['Zapier', /\bzapier\b/i],
    ['Jira', /\bjira\b/i],
    ['Linear', /\blinear\.app\b/i],

    // Core Languages & Web Stack
    ['Python', /\bpython\b/i],
    ['TypeScript', /\btypescript\b/i],
    ['React', /\breact(\.js|js| native)?\b/i],
    ['Next.js', /\bnext\.?js\b/i],
    ['Node.js', /\bnode\.?js\b/i],
    ['Rust', /\brust\b/i],
    ['Golang', /\b(golang|go\s+developer|go\s+engineer)\b/i],
    ['Java', /\bjava\b(?!script)/i],
    ['Kotlin', /\bkotlin\b/i],
    ['Swift', /\bswift\b/i],
    ['GraphQL', /\bgraphql\b/i],
    ['C++', /\bc\+\+/i],
];

export function detectTechStack(text = '') {
    if (!text) return [];
    const found = [];
    for (const [name, regex] of TECH_STACK_RULES) {
        if (regex.test(text)) found.push(name);
    }
    return found;
}

export function classifyRoleFunction(title = '', department = '', team = '') {
    const titleLow = String(title || '').toLowerCase();
    const t = `${titleLow} ${department || ''} ${team || ''}`.toLowerCase();
    // Prioritize explicit GTM/Sales titles (e.g. "Account Executive, AI Native") before AI/ML
    if (/\b(account executive|sales representative|sales director|sales manager|head of sales|vp.{0,8}sales|sdr|bdr|business development|revops|revenue operations|account manager|solutions consultant|sales engineer)\b/.test(titleLow)) {
        return 'Sales / GTM';
    }
    if (/\b(ai|ml|machine learning|llm|genai|deep learning|nlp|computer vision|research scientist|applied scientist|prompt engineer)\b/.test(t)) {
        return 'AI / ML';
    }
    if (/\b(sales|gtm|go[- ]to[- ]market|partnerships)\b/.test(t)) {
        return 'Sales / GTM';
    }
    if (/\b(data engineer|data scientist|analytics|bi engineer|data analyst|data platform|machine learning ops|mlops)\b/.test(t)) {
        return 'Data / Analytics';
    }
    if (/\b(security|infosec|appsec|secops|cyber|compliance|trust|grc|it support|it engineer|systems administrator)\b/.test(t)) {
        return 'Security / IT';
    }
    if (/\b(engineer|developer|architect|devops|sre|infrastructure|platform|backend|frontend|full[- ]?stack|mobile|ios|android|embedded|firmware|qa|test automation)\b/.test(t)) {
        return 'Engineering';
    }
    if (/\b(marketing|growth|demand gen|seo|content|brand|communications|pr\b|product marketing)\b/.test(t)) {
        return 'Marketing / Growth';
    }
    if (/\b(product manager|product lead|product designer|ux|ui|design|researcher)\b/.test(t)) {
        return 'Product / Design';
    }
    if (/\b(customer success|support engineer|technical support|implementation|onboarding|account manager)\b/.test(t)) {
        return 'Customer Success';
    }
    if (/\b(recruiter|recruiting|talent|people ops|human resources|\bhr\b)\b/.test(t)) {
        return 'Recruiting / HR';
    }
    if (/\b(finance|accounting|controller|fp&a|legal|counsel|operations|procurement)\b/.test(t)) {
        return 'Finance / Ops';
    }
    return 'Other';
}

export function computeCompanySignal({ ats, slug, companyName, jobs, boardUrl = null }) {
    const now = Date.now();
    const cutoff14d = now - 14 * 86400 * 1000;
    const cutoff7d = now - 7 * 86400 * 1000;

    let recent14d = 0;
    let recent7d = 0;
    let remoteRoles = 0;
    let salaryRoles = 0;
    let sampleSalary = null;
    const funcCounts = {};
    const techCounts = new Map();
    let newestPublishedAt = null;
    let newestTs = 0;

    for (const j of jobs) {
        const ts = j.publishedAt ? Date.parse(j.publishedAt) : NaN;
        if (!Number.isNaN(ts)) {
            if (ts >= cutoff14d) recent14d++;
            if (ts >= cutoff7d) recent7d++;
            if (ts > newestTs) {
                newestTs = ts;
                newestPublishedAt = j.publishedAt;
            }
        }
        if (j.workplaceType === 'remote') remoteRoles++;
        if (j.compensation) {
            salaryRoles++;
            if (!sampleSalary) sampleSalary = j.compensation;
        }
        const fn = j.roleCategory || classifyRoleFunction(j.title, j.department, j.team);
        funcCounts[fn] = (funcCounts[fn] || 0) + 1;

        for (const tech of j.detectedTechStack || []) {
            techCounts.set(tech, (techCounts.get(tech) || 0) + 1);
        }
    }

    const openRoles = jobs.length;
    const salesRoles = funcCounts['Sales / GTM'] || 0;
    const aiRoles = funcCounts['AI / ML'] || 0;
    const engRoles = funcCounts['Engineering'] || 0;
    const dataRoles = funcCounts['Data / Analytics'] || 0;
    const marketingRoles = funcCounts['Marketing / Growth'] || 0;
    const hiringVelocityPct = openRoles > 0 ? Math.round((recent14d / openRoles) * 100) : 0;

    const detectedTechStack = [...techCounts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 20)
        .map(([name]) => name);

    // Deterministic B2B Buying Intent Score (0-100)
    let score = 20;
    if (openRoles >= 50) score += 20;
    else if (openRoles >= 20) score += 15;
    else if (openRoles >= 8) score += 10;
    else if (openRoles >= 3) score += 5;

    if (recent14d >= 15) score += 22;
    else if (recent14d >= 5) score += 16;
    else if (recent14d >= 2) score += 10;
    else if (recent14d >= 1) score += 5;

    if (salesRoles >= 3) score += 14;
    else if (salesRoles >= 1) score += 8;

    if (aiRoles >= 2 || dataRoles >= 2) score += 12;
    else if (aiRoles >= 1 || dataRoles >= 1) score += 7;

    if (detectedTechStack.length >= 6) score += 8;
    else if (detectedTechStack.length >= 3) score += 5;
    else if (detectedTechStack.length >= 1) score += 2;

    if (salaryRoles > 0) score += 4;

    const buyingIntentScore = Math.max(0, Math.min(100, score));
    const buyingIntentTier = buyingIntentScore >= 70 ? 'HIGH' : buyingIntentScore >= 48 ? 'MEDIUM' : 'STANDARD';

    const highlights = [];
    if (recent14d > 0) highlights.push(`${recent14d} new in 14d`);
    if (salesRoles > 0) highlights.push(`${salesRoles} Sales/GTM`);
    if (aiRoles > 0) highlights.push(`${aiRoles} AI/ML`);
    if (engRoles > 0 && highlights.length < 3) highlights.push(`${engRoles} Eng`);
    if (dataRoles > 0 && highlights.length < 3) highlights.push(`${dataRoles} Data`);

    const stackPreview = detectedTechStack.slice(0, 6).join(', ');
    const hiringSignalSummary = `${buyingIntentTier} INTENT (${buyingIntentScore}/100): ${openRoles} open roles${highlights.length ? ` (${highlights.join(' · ')})` : ''}${stackPreview ? ` · Stack: ${stackPreview}` : ''}`;

    const topOpenRoles = [...jobs]
        .sort((a, b) => (Date.parse(b.publishedAt || '') || 0) - (Date.parse(a.publishedAt || '') || 0))
        .slice(0, 5)
        .map((j) => ({
            title: j.title,
            roleCategory: j.roleCategory,
            location: j.location,
            workplaceType: j.workplaceType,
            compensation: j.compensation,
            publishedAt: j.publishedAt,
            jobUrl: j.jobUrl,
        }));

    return {
        recordType: 'company_signal',
        ats,
        companySlug: slug,
        companyName: companyName || slug,
        boardUrl: boardUrl || jobs[0]?.jobUrl || null,
        buyingIntentScore,
        buyingIntentTier,
        hiringSignalSummary,
        openRoles,
        recentRoles7d: recent7d,
        recentRoles14d: recent14d,
        hiringVelocityPct,
        salesRoles,
        aiRoles,
        engRoles,
        dataRoles,
        marketingRoles,
        remoteRoles,
        rolesWithSalary: salaryRoles,
        sampleSalary,
        detectedTechStack,
        roleBreakdown: funcCounts,
        newestPublishedAt,
        topOpenRoles,
        scrapedAt: new Date().toISOString(),
    };
}
