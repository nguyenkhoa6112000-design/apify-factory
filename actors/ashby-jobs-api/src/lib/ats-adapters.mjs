import { fetchJson, stripHtml, normalizeSlug } from './http.mjs';

export const DEFAULT_SLUGS = {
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
    },
    'all-verified-123': DEFAULT_SLUGS,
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
    },
    'enterprise-global': {
        greenhouse: [
            'andurilindustries', 'waymo', 'samsara', 'toast', 'elastic',
            'flexport', 'airbnb', 'instacart', 'dropbox', 'lyft',
        ],
        ashby: ['openai', 'notion', 'ramp', 'benchling', 'zapier'],
        lever: ['palantir', 'veeva', 'zoox', 'anchorage'],
        smartrecruiters: DEFAULT_SLUGS.smartrecruiters,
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
