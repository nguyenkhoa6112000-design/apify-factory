import { fetchJson, fetchText, stripHtml, normalizeSlug } from './http.mjs';

export const DEFAULT_SLUGS = {
    workday: [
        'https://capitalone.wd12.myworkdayjobs.com/Capital_One',
        'https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite',
        'https://wd1.myworkdaysite.com/recruiting/wf/WellsFargoJobs',
        'https://salesforce.wd12.myworkdayjobs.com/External_Career_Site',
        'https://boeing.wd1.myworkdayjobs.com/EXTERNAL_CAREERS',
        'https://wd1.myworkdaysite.com/recruiting/fmr/FidelityCareers',
        'https://intel.wd1.myworkdayjobs.com/External',
        'https://nike.wd1.myworkdayjobs.com/nke',
        'https://broadcom.wd1.myworkdayjobs.com/External_Career',
        'https://pfizer.wd1.myworkdayjobs.com/PfizerCareers',
        'https://paypal.wd1.myworkdayjobs.com/jobs',
        'https://mastercard.wd1.myworkdayjobs.com/CorporateCareers',
        'https://blackrock.wd1.myworkdayjobs.com/BlackRock_Professional',
        'https://wd1.myworkdaysite.com/recruiting/snapchat/snap',
        'https://sonyglobal.wd1.myworkdayjobs.com/SonyGlobalCareers',
    ],
    greenhouse: [
        'andurilindustries', 'databricks', 'stripe', 'anthropic', 'cloudflare',
        'mongodb', 'datadog', 'okta', 'waymo', 'samsara',
        'toast', 'elastic', 'brex', 'gitlab', 'flexport',
        'coinbase', 'affirm', 'robinhood', 'reddit', 'airbnb',
        'fivetran', 'scaleai', 'figma', 'intercom', 'lyft',
        'pinterest', 'klaviyo', 'asana', 'instacart', 'twilio',
        'nuro', 'gusto', 'dropbox', 'vercel', 'chime',
        'faire', 'mercury', 'carta', 'duolingo', 'checkr',
        'coursera', 'launchdarkly', 'discord', 'squarespace', 'airtable',
        'cockroachlabs', 'typeform', 'stabilityai', 'planetscale', 'calendly',
    ],
    ashby: [
        'openai', 'harvey', 'Sierra', 'ramp', 'cognition',
        'notion', 'perplexity', 'cohere', 'baseten', 'langchain',
        'fireworks', 'mercor', 'elevenlabs', 'decagon', 'supabase',
        'n8n', 'modal', 'ashby', 'benchling', 'vanta',
        'suno', 'watershed', 'hex', 'render', 'deepgram',
        'dust', 'replit', 'linear', 'abridge', 'omni',
        'workos', 'livekit', 'anyscale', 'cartesia', 'multiverse',
        'synthesia', 'krea', 'pika', 'posthog', 'pinecone',
        'resend', 'railway', 'zapier', 'vapi', 'clerk',
        'hightouch', 'weaviate', 'neon',
    ],
    lever: [
        'veeva', 'palantir', 'zoox', 'waabi', 'coupa',
        'outreach', 'wealthfront', 'anchorage', 'weride', 'kavak',
    ],
    smartrecruiters: [
        'BoschGroup', 'Eurofins', 'Equinox', 'Continental', 'Experian',
        'AveryDennison', 'WesternDigital', 'Wise', 'Ubisoft2', 'Sodexo',
        'Colliers', 'Canva', 'LVMH', 'ServiceNow', 'Thales',
    ],
    workable: [
        'epignosis', 'blueground', 'hackthebox', 'skroutz', 'persado',
        'transifex', 'helloprint', 'toggl', 'factorial', 'taxfix',
    ],
    recruitee: [
        'bunq', 'mollie', 'whereby', 'sendcloud', 'mambu',
        'storyblok', 'channable', 'bynder', 'swapfiets', 'funda',
    ],
};

export const COMPANY_PRESETS = {
    'top-ai-tech': {
        greenhouse: [
            'anthropic', 'stripe', 'databricks', 'cloudflare', 'scaleai',
            'figma', 'vercel', 'airbnb', 'coinbase', 'andurilindustries',
            'waymo', 'discord',
        ],
        ashby: [
            'openai', 'perplexity', 'cognition', 'harvey', 'cohere',
            'elevenlabs', 'langchain', 'linear', 'notion', 'ramp',
            'supabase', 'replit', 'n8n', 'posthog',
        ],
        lever: ['palantir', 'zoox', 'waabi'],
        smartrecruiters: ['Canva', 'Wise', 'ServiceNow'],
        workable: ['epignosis'],
        recruitee: ['bunq'],
    },
    'all-verified-123': {
        greenhouse: DEFAULT_SLUGS.greenhouse,
        ashby: DEFAULT_SLUGS.ashby,
        lever: DEFAULT_SLUGS.lever,
        smartrecruiters: DEFAULT_SLUGS.smartrecruiters,
        workable: [],
        recruitee: [],
    },
    'ai-devtools': {
        greenhouse: [
            'anthropic', 'databricks', 'scaleai', 'cloudflare', 'vercel',
            'gitlab', 'datadog', 'mongodb', 'cockroachlabs', 'planetscale',
            'stabilityai',
        ],
        ashby: [
            'openai', 'perplexity', 'cognition', 'harvey', 'Sierra',
            'cohere', 'baseten', 'langchain', 'fireworks', 'elevenlabs',
            'decagon', 'supabase', 'n8n', 'modal', 'suno',
            'deepgram', 'replit', 'linear', 'livekit', 'pinecone',
            'anyscale', 'weaviate', 'neon', 'render', 'railway',
        ],
        lever: ['palantir', 'zoox', 'waabi'],
        smartrecruiters: [],
        workable: [],
        recruitee: [],
    },
    'fintech-saas': {
        greenhouse: [
            'stripe', 'brex', 'coinbase', 'affirm', 'robinhood',
            'chime', 'mercury', 'carta', 'gusto', 'checkr',
            'okta', 'intercom', 'klaviyo', 'asana', 'twilio',
            'fivetran', 'airtable', 'launchdarkly', 'calendly',
        ],
        ashby: [
            'ramp', 'notion', 'vanta', 'ashby', 'watershed',
            'hex', 'omni', 'workos', 'clerk', 'hightouch',
        ],
        lever: ['veeva', 'coupa', 'outreach', 'wealthfront'],
        smartrecruiters: ['Wise', 'ServiceNow'],
        workable: [],
        recruitee: ['bunq'],
    },
    'enterprise-global': {
        greenhouse: [
            'andurilindustries', 'waymo', 'samsara', 'toast', 'elastic',
            'flexport', 'airbnb', 'instacart', 'dropbox', 'lyft',
        ],
        ashby: ['openai', 'notion', 'ramp', 'benchling', 'zapier'],
        lever: ['palantir', 'veeva', 'zoox', 'anchorage'],
        smartrecruiters: DEFAULT_SLUGS.smartrecruiters,
        workable: [],
        recruitee: [],
    },
};

function detectWorkplace(text = '', isRemoteFlag = false, workplaceField = '') {
    const combined = `${workplaceField || ''} ${text || ''}`.toLowerCase();
    if (isRemoteFlag || /\bremote\b/.test(combined)) return 'remote';
    if (/\bhybrid\b/.test(combined)) return 'hybrid';
    if (/\bon[\s-]?site\b|\bin[\s-]?office\b/.test(combined)) return 'onsite';
    return 'unspecified';
}

function toIso(val) {
    if (!val) return null;
    try {
        const d = typeof val === 'number' ? new Date(val) : new Date(val);
        return Number.isNaN(d.getTime()) ? null : d.toISOString();
    } catch {
        return null;
    }
}

export function matchesFilters(job, filters) {
    const {
        keywords = [],
        excludeKeywords = [],
        locations = [],
        departments = [],
        remoteOnly = false,
        hasSalaryOnly = false,
        postedWithinDays = 0,
    } = filters || {};

    if (remoteOnly && job.workplaceType !== 'remote') return false;
    if (hasSalaryOnly && !job.compensation) return false;

    if (postedWithinDays > 0 && job.publishedAt) {
        const cutoff = Date.now() - postedWithinDays * 86400 * 1000;
        const ts = Date.parse(job.publishedAt);
        if (!Number.isNaN(ts) && ts < cutoff) return false;
    }

    const cleanKw = keywords.map((k) => String(k || '').trim().toLowerCase()).filter(Boolean);
    const titleAndDesc = `${job.title} ${job.companyName || ''} ${job.department || ''} ${job.team || ''} ${job.descriptionText || ''}`.toLowerCase();
    if (cleanKw.length > 0) {
        const matched = cleanKw.some((k) => titleAndDesc.includes(k));
        if (!matched) return false;
    }
    const cleanExcl = excludeKeywords.map((k) => String(k || '').trim().toLowerCase()).filter(Boolean);
    if (cleanExcl.length > 0) {
        const excluded = cleanExcl.some((k) => job.title.toLowerCase().includes(k));
        if (excluded) return false;
    }
    const cleanLoc = locations.map((l) => String(l || '').trim().toLowerCase()).filter(Boolean);
    if (cleanLoc.length > 0) {
        const locStr = `${job.location || ''} ${job.country || ''}`.toLowerCase();
        const locMatch = cleanLoc.some((l) => locStr.includes(l));
        if (!locMatch) return false;
    }
    const cleanDep = departments.map((d) => String(d || '').trim().toLowerCase()).filter(Boolean);
    if (cleanDep.length > 0) {
        const depStr = `${job.department || ''} ${job.team || ''}`.toLowerCase();
        const depMatch = cleanDep.some((d) => depStr.includes(d));
        if (!depMatch) return false;
    }
    return true;
}

export async function fetchGreenhouseBoard(rawSlug, { includeDescription = false } = {}) {
    const slug = normalizeSlug(rawSlug);
    if (!slug) return { slug: rawSlug, ok: false, jobs: [], error: 'invalid_slug' };
    const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(slug)}/jobs${includeDescription ? '?content=true' : ''}`;
    const res = await fetchJson(url);
    if (!res.ok || !Array.isArray(res.data?.jobs)) {
        return { slug, ok: false, jobs: [], status: res.status, error: res.error || `http_${res.status}` };
    }
    const nowIso = new Date().toISOString();
    const jobs = res.data.jobs.map((j) => {
        const location = j.location?.name || '';
        const dept = j.departments?.[0]?.name || null;
        const descText = includeDescription && j.content ? stripHtml(j.content) : null;
        return {
            ats: 'greenhouse',
            companySlug: slug,
            companyName: j.company_name || slug,
            jobId: String(j.id),
            title: j.title || '',
            department: dept,
            team: j.departments?.map((d) => d.name).filter(Boolean).join(', ') || null,
            location,
            country: null,
            workplaceType: detectWorkplace(location, false, ''),
            employmentType: null,
            compensation: null,
            publishedAt: toIso(j.first_published || j.updated_at),
            updatedAt: toIso(j.updated_at),
            jobUrl: j.absolute_url || null,
            applyUrl: j.absolute_url || null,
            descriptionText: descText,
            scrapedAt: nowIso,
        };
    });
    return { slug, ok: true, jobs };
}

export async function fetchAshbyBoard(rawSlug, { includeDescription = false } = {}) {
    const slug = normalizeSlug(rawSlug);
    if (!slug) return { slug: rawSlug, ok: false, jobs: [], error: 'invalid_slug' };
    const url = `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(slug)}?includeCompensation=true`;
    const res = await fetchJson(url);
    if (!res.ok || !Array.isArray(res.data?.jobs)) {
        return { slug, ok: false, jobs: [], status: res.status, error: res.error || `http_${res.status}` };
    }
    const nowIso = new Date().toISOString();
    const jobs = res.data.jobs
        .filter((j) => j.isListed !== false)
        .map((j) => {
            const compSummary = j.compensation?.compensationTierSummary || j.compensation?.scrapeableCompensationSalarySummary || null;
            const country = j.address?.postalAddress?.addressCountry || null;
            return {
                ats: 'ashby',
                companySlug: slug,
                companyName: slug,
                jobId: String(j.id),
                title: j.title || '',
                department: j.department || null,
                team: j.team || null,
                location: j.location || '',
                country,
                workplaceType: detectWorkplace(j.location, Boolean(j.isRemote), j.workplaceType),
                employmentType: j.employmentType || null,
                compensation: compSummary,
                publishedAt: toIso(j.publishedAt),
                updatedAt: toIso(j.publishedAt),
                jobUrl: j.jobUrl || null,
                applyUrl: j.applyUrl || j.jobUrl || null,
                descriptionText: includeDescription ? (j.descriptionPlain || stripHtml(j.descriptionHtml || '')) : null,
                scrapedAt: nowIso,
            };
        });
    return { slug, ok: true, jobs };
}

export async function fetchLeverBoard(rawSlug, { includeDescription = false } = {}) {
    const slug = normalizeSlug(rawSlug);
    if (!slug) return { slug: rawSlug, ok: false, jobs: [], error: 'invalid_slug' };
    const url = `https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`;
    const res = await fetchJson(url);
    if (!res.ok || !Array.isArray(res.data)) {
        return { slug, ok: false, jobs: [], status: res.status, error: res.error || `http_${res.status}` };
    }
    const nowIso = new Date().toISOString();
    const jobs = res.data.map((j) => {
        const location = j.categories?.location || (Array.isArray(j.categories?.allLocations) ? j.categories.allLocations.join('; ') : '');
        return {
            ats: 'lever',
            companySlug: slug,
            companyName: slug,
            jobId: String(j.id),
            title: j.text || '',
            department: j.categories?.department || null,
            team: j.categories?.team || null,
            location,
            country: j.country || null,
            workplaceType: detectWorkplace(location, false, j.workplaceType),
            employmentType: j.categories?.commitment || null,
            compensation: j.salaryRange ? `${j.salaryRange.currency || ''} ${j.salaryRange.min || ''}-${j.salaryRange.max || ''} ${j.salaryRange.interval || ''}`.trim() : null,
            publishedAt: toIso(j.createdAt),
            updatedAt: toIso(j.createdAt),
            jobUrl: j.hostedUrl || null,
            applyUrl: j.applyUrl || j.hostedUrl || null,
            descriptionText: includeDescription ? (j.descriptionPlain || stripHtml(j.description || '')) : null,
            scrapedAt: nowIso,
        };
    });
    return { slug, ok: true, jobs };
}

export async function fetchSmartRecruitersBoard(rawSlug, { maxPerCompany = 100 } = {}) {
    const slug = normalizeSlug(rawSlug);
    if (!slug) return { slug: rawSlug, ok: false, jobs: [], error: 'invalid_slug' };
    const jobs = [];
    const pageSize = Math.min(100, Math.max(1, maxPerCompany));
    let offset = 0;
    const nowIso = new Date().toISOString();

    while (jobs.length < maxPerCompany) {
        const url = `https://api.smartrecruiters.com/v1/companies/${encodeURIComponent(slug)}/postings?limit=${pageSize}&offset=${offset}`;
        const res = await fetchJson(url);
        if (!res.ok || !Array.isArray(res.data?.content)) {
            if (offset === 0) return { slug, ok: false, jobs: [], status: res.status, error: res.error || `http_${res.status}` };
            break;
        }
        const batch = res.data.content;
        if (batch.length === 0) break;

        for (const j of batch) {
            const loc = j.location || {};
            const location = loc.fullLocation || [loc.city, loc.region, loc.country].filter(Boolean).join(', ');
            const isRemote = Boolean(loc.remote);
            const wp = loc.remote ? 'remote' : (loc.hybrid ? 'hybrid' : detectWorkplace(location, isRemote, ''));
            jobs.push({
                ats: 'smartrecruiters',
                companySlug: slug,
                companyName: j.company?.name || slug,
                jobId: String(j.id),
                title: j.name || '',
                department: j.department?.label || j.function?.label || null,
                team: j.industry?.label || null,
                location,
                country: loc.country ? String(loc.country).toUpperCase() : null,
                workplaceType: wp,
                employmentType: j.typeOfEmployment?.label || null,
                compensation: null,
                publishedAt: toIso(j.releasedDate),
                updatedAt: toIso(j.releasedDate),
                jobUrl: `https://jobs.smartrecruiters.com/${encodeURIComponent(slug)}/${encodeURIComponent(String(j.id))}`,
                applyUrl: `https://jobs.smartrecruiters.com/${encodeURIComponent(slug)}/${encodeURIComponent(String(j.id))}`,
                descriptionText: null,
                experienceLevel: j.experienceLevel?.label || null,
                scrapedAt: nowIso,
            });
            if (jobs.length >= maxPerCompany) break;
        }
        offset += batch.length;
        if (offset >= (res.data.totalFound || 0)) break;
    }
    return { slug, ok: true, jobs };
}

let workableChain = Promise.resolve();
let lastWorkableAt = 0;

export async function fetchWorkableBoard(rawSlug, { includeDescription = false } = {}) {
    const slug = normalizeSlug(rawSlug);
    if (!slug) return { slug: rawSlug, ok: false, jobs: [], error: 'invalid_slug' };
    // Workable rate-limits rapid bursts from a single IP; serialize requests with 350ms spacing.
    await new Promise((resolve) => {
        workableChain = workableChain.then(async () => {
            const wait = Math.max(0, 350 - (Date.now() - lastWorkableAt));
            if (wait > 0) await new Promise((r) => setTimeout(r, wait));
            lastWorkableAt = Date.now();
            resolve();
        });
    });
    const url = `https://apply.workable.com/api/v1/widget/accounts/${encodeURIComponent(slug)}${includeDescription ? '?details=true' : ''}`;
    const res = await fetchJson(url);
    if (res.ok && Array.isArray(res.data?.jobs)) {
        const nowIso = new Date().toISOString();
        const companyName = res.data.name || slug;
        const jobs = res.data.jobs.map((j) => {
            const locParts = [j.city, j.state, j.country].filter(Boolean);
            const location = locParts.join(', ') || (Array.isArray(j.locations) && j.locations[0]
                ? [j.locations[0].city, j.locations[0].region, j.locations[0].country].filter(Boolean).join(', ')
                : '');
            const country = j.country || j.locations?.[0]?.countryCode || null;
            return {
                ats: 'workable',
                companySlug: slug,
                companyName,
                jobId: String(j.shortcode || j.code || j.url || `${slug}-${j.title}`),
                title: j.title || '',
                department: j.department || j.function || null,
                team: j.function && j.function !== j.department ? j.function : null,
                location,
                country,
                workplaceType: detectWorkplace(location, Boolean(j.telecommuting), j.telecommuting ? 'remote' : ''),
                employmentType: j.employment_type || null,
                compensation: null,
                publishedAt: toIso(j.published_on || j.created_at),
                updatedAt: toIso(j.published_on || j.created_at),
                jobUrl: j.url || j.shortlink || null,
                applyUrl: j.application_url || j.url || j.shortlink || null,
                descriptionText: includeDescription && j.description ? stripHtml(j.description) : null,
                scrapedAt: nowIso,
            };
        });
        return { slug, ok: true, jobs };
    }

    // Fallback to Workable v3 JSON search endpoint if widget v1 fails/429s
    try {
        const v3Res = await fetch(`https://apply.workable.com/api/v3/accounts/${encodeURIComponent(slug)}/jobs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (compatible; ApifyDataBot/2.0)',
                Accept: 'application/json',
            },
            body: JSON.stringify({ query: '', location: [], department: [], worktype: [], remote: [] }),
            signal: AbortSignal.timeout(12000),
        });
        if (!v3Res.ok) {
            return { slug, ok: false, jobs: [], status: v3Res.status, error: res.error || `http_${v3Res.status}` };
        }
        const v3Data = await v3Res.json();
        if (!Array.isArray(v3Data?.results)) {
            return { slug, ok: false, jobs: [], status: v3Res.status, error: 'invalid_workable_v3' };
        }
        const nowIso = new Date().toISOString();
        const jobs = v3Data.results.map((j) => {
            const loc = j.location || {};
            const location = [loc.city, loc.region, loc.country].filter(Boolean).join(', ');
            const jobUrl = j.shortcode ? `https://apply.workable.com/j/${j.shortcode}` : null;
            return {
                ats: 'workable',
                companySlug: slug,
                companyName: slug,
                jobId: String(j.shortcode || j.id),
                title: j.title || '',
                department: Array.isArray(j.department) ? (j.department[0] || null) : (j.department || null),
                team: Array.isArray(j.department) && j.department.length > 1 ? j.department.slice(1).join(', ') : null,
                location,
                country: loc.countryCode || loc.country || null,
                workplaceType: detectWorkplace(location, Boolean(j.remote), j.workplace || ''),
                employmentType: j.type || null,
                compensation: null,
                publishedAt: toIso(j.published),
                updatedAt: toIso(j.published),
                jobUrl,
                applyUrl: jobUrl ? `${jobUrl}/apply` : null,
                descriptionText: null,
                scrapedAt: nowIso,
            };
        });
        return { slug, ok: true, jobs };
    } catch (err) {
        return { slug, ok: false, jobs: [], status: res.status || 0, error: err?.message || res.error || 'workable_failed' };
    }
}

export async function fetchRecruiteeBoard(rawSlug, { includeDescription = false } = {}) {
    const slug = normalizeSlug(rawSlug).toLowerCase();
    if (!slug) return { slug: rawSlug, ok: false, jobs: [], error: 'invalid_slug' };
    const url = `https://${encodeURIComponent(slug)}.recruitee.com/api/offers/`;
    const res = await fetchJson(url);
    if (!res.ok || !Array.isArray(res.data?.offers)) {
        return { slug, ok: false, jobs: [], status: res.status, error: res.error || `http_${res.status}` };
    }
    const nowIso = new Date().toISOString();
    const jobs = res.data.offers
        .filter((j) => !j.status || j.status === 'published')
        .map((j) => {
            const location = j.location || [j.city, j.state_name, j.country].filter(Boolean).join(', ');
            const wp = j.remote ? 'remote' : (j.hybrid ? 'hybrid' : (j.on_site ? 'onsite' : detectWorkplace(location, false, '')));
            let comp = null;
            if (j.salary && (j.salary.min || j.salary.max)) {
                const cur = j.salary.currency || '';
                const range = j.salary.min && j.salary.max
                    ? `${j.salary.min}–${j.salary.max}`
                    : String(j.salary.min || j.salary.max);
                const period = j.salary.period ? `/${j.salary.period}` : '';
                comp = `${cur} ${range}${period}`.trim();
            }
            const descText = includeDescription
                ? stripHtml([j.description, j.requirements].filter(Boolean).join('\n'))
                : null;
            return {
                ats: 'recruitee',
                companySlug: slug,
                companyName: j.company_name || slug,
                jobId: String(j.id),
                title: j.title || '',
                department: j.department || null,
                team: j.category_code || null,
                location,
                country: j.country_code || j.country || null,
                workplaceType: wp,
                employmentType: j.employment_type_code || null,
                compensation: comp,
                publishedAt: toIso(j.published_at || j.created_at),
                updatedAt: toIso(j.updated_at || j.published_at || j.created_at),
                jobUrl: j.careers_url || null,
                applyUrl: j.careers_apply_url || j.careers_url || null,
                descriptionText: descText,
                scrapedAt: nowIso,
            };
        });
    return { slug, ok: true, jobs };
}

const workdayClusterChains = new Map();
const workdayClusterLastAt = new Map();

export function parseWorkdayBoardUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    try {
        const u = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
        const host = u.hostname.toLowerCase();
        const parts = u.pathname.split('/').filter(Boolean);
        if (host.endsWith('.myworkdayjobs.com')) {
            const hostParts = host.split('.');
            const tenant = hostParts[0];
            const cluster = hostParts[1] || 'wd1';
            const cleanParts = parts.filter((p) => !/^[a-z]{2}(?:-[a-z]{2})?$/i.test(p));
            // Accept both .../wday/cxs/{tenant}/{site}/jobs and .../{site}
            let site = cleanParts[0];
            if (cleanParts[0] === 'wday' && cleanParts[1] === 'cxs' && cleanParts[3]) {
                site = cleanParts[3];
            }
            if (tenant && site) {
                return {
                    origin: u.origin,
                    cluster,
                    tenant,
                    site,
                    boardUrl: `${u.origin}/${site}`,
                    apiUrl: `${u.origin}/wday/cxs/${encodeURIComponent(tenant)}/${encodeURIComponent(site)}/jobs`,
                };
            }
        }
        if (host.endsWith('.myworkdaysite.com') && parts[0] === 'recruiting' && parts[1] && parts[2]) {
            const cluster = host.split('.')[0] || 'wd1';
            const tenant = parts[1];
            const site = parts[2];
            return {
                origin: u.origin,
                cluster,
                tenant,
                site,
                boardUrl: `${u.origin}/recruiting/${tenant}/${site}`,
                apiUrl: `${u.origin}/wday/cxs/${encodeURIComponent(tenant)}/${encodeURIComponent(site)}/jobs`,
            };
        }
    } catch {
        return null;
    }
    return null;
}

function parseWorkdayPostedOn(text) {
    if (!text || typeof text !== 'string') return null;
    const s = text.toLowerCase();
    const now = Date.now();
    if (s.includes('today')) return new Date(now).toISOString();
    if (s.includes('yesterday')) return new Date(now - 86400 * 1000).toISOString();
    const m = s.match(/(\d+)\+?\s*day/);
    if (m) return new Date(now - Number(m[1]) * 86400 * 1000).toISOString();
    return null;
}

export async function fetchWorkdayBoard(rawBoardUrl, { maxPerCompany = 100, searchText = '' } = {}) {
    const parsed = parseWorkdayBoardUrl(rawBoardUrl);
    if (!parsed) return { slug: rawBoardUrl, ok: false, jobs: [], error: 'invalid_workday_url' };

    const jobs = [];
    const pageSize = 20; // Workday wday/cxs enforces max limit=20 per request
    const maxPages = Math.min(25, Math.ceil(Math.max(1, maxPerCompany) / pageSize));
    let offset = 0;
    const nowIso = new Date().toISOString();

    for (let page = 0; page < maxPages && jobs.length < maxPerCompany; page++) {
        // Gentle per-cluster spacing (250ms) prevents shared wd1/wd3/wd5 429 throttling
        const prev = workdayClusterChains.get(parsed.cluster) || Promise.resolve();
        await new Promise((resolve) => {
            const next = prev.then(async () => {
                const last = workdayClusterLastAt.get(parsed.cluster) || 0;
                const wait = Math.max(0, 250 - (Date.now() - last));
                if (wait > 0) await new Promise((r) => setTimeout(r, wait));
                workdayClusterLastAt.set(parsed.cluster, Date.now());
                resolve();
            });
            workdayClusterChains.set(parsed.cluster, next);
        });

        let data = null;
        let lastStatus = 0;
        let lastError = null;
        for (let attempt = 0; attempt <= 2; attempt++) {
            try {
                const res = await fetch(parsed.apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        Origin: parsed.origin,
                        Referer: parsed.boardUrl,
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                    },
                    body: JSON.stringify({
                        appliedFacets: {},
                        limit: pageSize,
                        offset,
                        searchText: searchText || '',
                    }),
                    signal: AbortSignal.timeout(12000),
                });
                lastStatus = res.status;
                if (res.status === 429 || res.status >= 500) {
                    await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
                    continue;
                }
                if (!res.ok) break;
                data = await res.json();
                break;
            } catch (err) {
                lastError = err?.message || 'workday_fetch_failed';
                if (attempt < 2) await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
            }
        }

        if (!data || !Array.isArray(data.jobPostings)) {
            if (page === 0) return { slug: parsed.tenant, ok: false, jobs: [], status: lastStatus, error: lastError || `http_${lastStatus}` };
            break;
        }
        const batch = data.jobPostings;
        if (batch.length === 0) break;

        for (const j of batch) {
            const extPath = j.externalPath || '';
            const fullUrl = extPath ? `${parsed.boardUrl}${extPath.startsWith('/') ? '' : '/'}${extPath}` : parsed.boardUrl;
            const jobId = (Array.isArray(j.bulletFields) && j.bulletFields[0]) ? String(j.bulletFields[0]) : (extPath || `${parsed.tenant}-${j.title}`);
            const location = j.locationsText || '';
            const postedIso = parseWorkdayPostedOn(j.postedOn);
            jobs.push({
                ats: 'workday',
                companySlug: parsed.tenant,
                companyName: parsed.tenant,
                jobId,
                title: j.title || '',
                department: null,
                team: null,
                location,
                country: null,
                workplaceType: detectWorkplace(`${location} ${extPath}`, false, ''),
                employmentType: null,
                compensation: null,
                publishedAt: postedIso,
                updatedAt: postedIso,
                jobUrl: fullUrl,
                applyUrl: fullUrl,
                descriptionText: null,
                scrapedAt: nowIso,
            });
            if (jobs.length >= maxPerCompany) break;
        }
        offset += batch.length;
        if (offset >= (data.total || 0)) break;
    }

    return { slug: parsed.tenant, ok: true, jobs };
}

export async function fetchAtsBoard(ats, slug, opts = {}) {
    if (ats === 'workday') return fetchWorkdayBoard(slug, opts);
    if (ats === 'greenhouse') return fetchGreenhouseBoard(slug, opts);
    if (ats === 'ashby') return fetchAshbyBoard(slug, opts);
    if (ats === 'lever') return fetchLeverBoard(slug, opts);
    if (ats === 'smartrecruiters') return fetchSmartRecruitersBoard(slug, opts);
    if (ats === 'workable') return fetchWorkableBoard(slug, opts);
    if (ats === 'recruitee') return fetchRecruiteeBoard(slug, opts);
    return { slug, ok: false, jobs: [], error: `unsupported_ats_${ats}` };
}

const ATS_URL_PATTERNS = [
    { ats: 'workday', re: /(https?:\/\/[a-zA-Z0-9-]+\.wd\d+\.myworkdayjobs\.com\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?[a-zA-Z0-9_-]{1,80})/i },
    { ats: 'workday', re: /(https?:\/\/wd\d+\.myworkdaysite\.com\/recruiting\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]{1,80})/i },
    { ats: 'greenhouse', re: /https?:\/\/(?:job-boards|boards)\.greenhouse\.io\/(?:embed\/job_board(?:\/js)?\?for=|v1\/boards\/)?([a-zA-Z0-9_-]{2,64})/i },
    { ats: 'greenhouse', re: /https?:\/\/boards-api\.greenhouse\.io\/v1\/boards\/([a-zA-Z0-9_-]{2,64})/i },
    { ats: 'ashby', re: /https?:\/\/jobs\.ashbyhq\.com\/([a-zA-Z0-9_.-]{2,64})/i },
    { ats: 'ashby', re: /https?:\/\/api\.ashbyhq\.com\/posting-api\/job-board\/([a-zA-Z0-9_.-]{2,64})/i },
    { ats: 'lever', re: /https?:\/\/jobs\.lever\.co\/([a-zA-Z0-9_-]{2,64})/i },
    { ats: 'lever', re: /https?:\/\/api\.lever\.co\/v0\/postings\/([a-zA-Z0-9_-]{2,64})/i },
    { ats: 'smartrecruiters', re: /https?:\/\/jobs\.smartrecruiters\.com\/([a-zA-Z0-9_-]{2,64})/i },
    { ats: 'workable', re: /https?:\/\/apply\.workable\.com\/(?:j\/)?([a-zA-Z0-9_-]{2,64})/i },
    { ats: 'recruitee', re: /https?:\/\/([a-zA-Z0-9-]{2,64})\.recruitee\.com/i },
];

const BAD_SLUGS = new Set(['embed', 'v1', 'v0', 'api', 'j', 'jobs', 'careers', 'company', 'companies', 'accounts', 'widget', 'www', 'app', 'apply', 'boards', 'posting-api']);

function extractAtsFromText(text) {
    if (!text) return null;
    for (const { ats, re } of ATS_URL_PATTERNS) {
        const m = text.match(re);
        if (m && m[1]) {
            const slug = m[1].replace(/[/?#&"').,;]+$/, '');
            if (slug.length >= 2 && !BAD_SLUGS.has(slug.toLowerCase())) {
                return { ats, slug };
            }
        }
    }
    return null;
}

async function quickProbeBoard(ats, slug) {
    const opts = { timeoutMs: 5000, retries: 0 };
    if (ats === 'greenhouse') {
        const r = await fetchJson(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(slug)}/jobs`, opts);
        return r.ok && Array.isArray(r.data?.jobs) && r.data.jobs.length > 0 ? { ats, slug, count: r.data.jobs.length } : null;
    }
    if (ats === 'ashby') {
        const r = await fetchJson(`https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(slug)}`, opts);
        const n = Array.isArray(r.data?.jobs) ? r.data.jobs.filter((j) => j.isListed !== false).length : 0;
        return r.ok && n > 0 ? { ats, slug, count: n } : null;
    }
    if (ats === 'lever') {
        const r = await fetchJson(`https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`, opts);
        return r.ok && Array.isArray(r.data) && r.data.length > 0 ? { ats, slug, count: r.data.length } : null;
    }
    if (ats === 'workable') {
        const r = await fetchJson(`https://apply.workable.com/api/v1/widget/accounts/${encodeURIComponent(slug)}`, opts);
        return r.ok && Array.isArray(r.data?.jobs) && r.data.jobs.length > 0 ? { ats, slug, count: r.data.jobs.length } : null;
    }
    if (ats === 'recruitee') {
        const clean = slug.toLowerCase().replace(/[^a-z0-9-]/g, '');
        if (!clean) return null;
        const r = await fetchJson(`https://${encodeURIComponent(clean)}.recruitee.com/api/offers/`, opts);
        return r.ok && Array.isArray(r.data?.offers) && r.data.offers.length > 0 ? { ats, slug: clean, count: r.data.offers.length } : null;
    }
    if (ats === 'smartrecruiters') {
        const r = await fetchJson(`https://api.smartrecruiters.com/v1/companies/${encodeURIComponent(slug)}/postings?limit=1&offset=0`, opts);
        return r.ok && Array.isArray(r.data?.content) && r.data.content.length > 0 ? { ats, slug, count: r.data.totalFound || r.data.content.length } : null;
    }
    if (ats === 'workday') {
        const res = await fetchWorkdayBoard(slug, { maxPerCompany: 5 });
        return res.ok && res.jobs.length > 0 ? { ats, slug, count: res.jobs.length } : null;
    }
    return null;
}

/**
 * Auto-detect which ATS hosts a company's career board from a domain, career URL, or company name.
 * Strategy:
 *  1) Direct ATS URL recognition (0 extra HTTP calls)
 *  2) Parallel probe of derived slug candidates across all 6 ATS APIs (~300ms)
 *  3) Career page HTML / redirect scan (/careers, /jobs, careers.<domain>) fallback
 */
export async function detectAtsFromDomain(rawInput, allowedSources = ['workday', 'greenhouse', 'ashby', 'lever', 'smartrecruiters', 'workable', 'recruitee']) {
    const raw = String(rawInput || '').trim();
    if (!raw) return { input: raw, detected: false };

    const allowed = new Set(allowedSources);

    // 1. Direct ATS URL match
    const direct = extractAtsFromText(raw);
    if (direct && allowed.has(direct.ats)) {
        return { input: raw, detected: true, ats: direct.ats, slug: direct.slug, method: 'direct_url' };
    }

    // Parse domain & optional explicit path
    let normalizedUrl = raw;
    if (!/^https?:\/\//i.test(normalizedUrl)) {
        normalizedUrl = `https://${normalizedUrl}`;
    }
    let host = '';
    let hasExplicitPath = false;
    try {
        const u = new URL(normalizedUrl);
        host = u.hostname.replace(/^www\./i, '').toLowerCase();
        hasExplicitPath = u.pathname && u.pathname !== '/' && u.pathname.length > 1;
    } catch {
        // Plain company name fallback
        host = raw.toLowerCase().replace(/[^a-z0-9-]/g, '');
    }

    const hostParts = host.split('.').filter(Boolean);
    const stem = (hostParts.length >= 2 && /^(careers|jobs|apply|boards)$/.test(hostParts[0]))
        ? hostParts[1]
        : (hostParts[0] || host);
    const tld = hostParts.length >= 2 ? hostParts[hostParts.length - 1] : '';

    // 2. Parallel direct slug probe (fast path)
    const slugCandidates = [...new Set([
        stem,
        stem.replace(/-/g, ''),
        tld === 'ai' ? `${stem}ai` : null,
        stem.charAt(0).toUpperCase() + stem.slice(1),
    ].filter((s) => s && s.length >= 2))];

    const probeOrder = ['greenhouse', 'ashby', 'lever', 'workable', 'recruitee', 'smartrecruiters'].filter((a) => allowed.has(a));
    const probeTasks = [];
    for (const ats of probeOrder) {
        for (const s of slugCandidates.slice(0, ats === 'smartrecruiters' ? 2 : 3)) {
            if (ats === 'recruitee' && s !== s.toLowerCase()) continue;
            if (ats !== 'smartrecruiters' && ats !== 'ashby' && s !== s.toLowerCase()) continue;
            probeTasks.push(quickProbeBoard(ats, s));
        }
    }
    const probeResults = await Promise.all(probeTasks);
    const hits = probeResults.filter(Boolean).sort((a, b) => b.count - a.count);
    if (hits.length > 0) {
        return { input: raw, domain: host, detected: true, ats: hits[0].ats, slug: hits[0].slug, jobCount: hits[0].count, method: 'slug_probe' };
    }

    // 3. Career page HTML & redirect scan fallback (handles non-obvious slugs like anduril.com -> andurilindustries)
    if (host.includes('.')) {
        const urlsToTry = hasExplicitPath
            ? [normalizedUrl]
            : [
                `https://${host}/careers`,
                `https://${host}/jobs`,
                `https://careers.${host}`,
                `https://jobs.${host}`,
            ];

        for (const candidateUrl of urlsToTry) {
            const page = await fetchText(candidateUrl, { timeoutMs: 6000, retries: 0 });
            if (!page.ok) continue;
            const fromFinal = extractAtsFromText(page.finalUrl);
            if (fromFinal && allowed.has(fromFinal.ats)) {
                const verified = await quickProbeBoard(fromFinal.ats, fromFinal.slug);
                if (verified) {
                    return { input: raw, domain: host, detected: true, ats: verified.ats, slug: verified.slug, jobCount: verified.count, method: 'career_redirect' };
                }
            }
            const fromHtml = extractAtsFromText(page.text.slice(0, 250000));
            if (fromHtml && allowed.has(fromHtml.ats)) {
                const verified = await quickProbeBoard(fromHtml.ats, fromHtml.slug);
                if (verified) {
                    return { input: raw, domain: host, detected: true, ats: verified.ats, slug: verified.slug, jobCount: verified.count, method: 'career_html' };
                }
            }
        }
    }

    return { input: raw, domain: host, detected: false };
}
