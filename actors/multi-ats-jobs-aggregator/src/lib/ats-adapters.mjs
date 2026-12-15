import { fetchJson, stripHtml, normalizeSlug } from './http.mjs';

export const DEFAULT_SLUGS = {
    greenhouse: [
        'stripe', 'anthropic', 'databricks', 'cloudflare', 'brex',
        'coinbase', 'gitlab', 'affirm', 'robinhood', 'reddit',
        'airbnb', 'scaleai', 'figma', 'lyft', 'pinterest',
        'instacart', 'gusto', 'dropbox', 'chime', 'vercel',
        'duolingo', 'discord', 'airtable',
    ],
    ashby: [
        'openai', 'harvey', 'ramp', 'notion', 'cognition',
        'perplexity', 'cohere', 'langchain', 'mercor', 'elevenlabs',
        'supabase', 'modal', 'ashby', 'benchling', 'vanta',
        'replit', 'linear', 'posthog', 'resend',
    ],
    lever: [
        'veeva', 'palantir', 'zoox', 'ro', 'coupa',
        'wealthfront', 'outreach', 'rigetti', 'anchorage', 'binance',
        'weride',
    ],
    smartrecruiters: [
        'BoschGroup', 'Eurofins', 'Equinox', 'Continental', 'Experian',
        'AveryDennison', 'WesternDigital', 'Wise', 'Ubisoft2', 'Canva',
        'LVMH', 'ServiceNow',
    ],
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
        postedWithinDays = 0,
    } = filters || {};

    if (remoteOnly && job.workplaceType !== 'remote') return false;

    if (postedWithinDays > 0 && job.publishedAt) {
        const cutoff = Date.now() - postedWithinDays * 86400 * 1000;
        const ts = Date.parse(job.publishedAt);
        if (!Number.isNaN(ts) && ts < cutoff) return false;
    }

    const titleAndDesc = `${job.title} ${job.department || ''} ${job.team || ''} ${job.descriptionText || ''}`.toLowerCase();
    if (keywords.length > 0) {
        const matched = keywords.some((k) => titleAndDesc.includes(String(k).toLowerCase()));
        if (!matched) return false;
    }
    if (excludeKeywords.length > 0) {
        const excluded = excludeKeywords.some((k) => job.title.toLowerCase().includes(String(k).toLowerCase()));
        if (excluded) return false;
    }
    if (locations.length > 0) {
        const locStr = `${job.location || ''} ${job.country || ''}`.toLowerCase();
        const locMatch = locations.some((l) => locStr.includes(String(l).toLowerCase()));
        if (!locMatch) return false;
    }
    if (departments.length > 0) {
        const depStr = `${job.department || ''} ${job.team || ''}`.toLowerCase();
        const depMatch = departments.some((d) => depStr.includes(String(d).toLowerCase()));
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
