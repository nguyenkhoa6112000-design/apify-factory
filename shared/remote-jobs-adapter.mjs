import { fetchJson, stripHtml } from './http.mjs';

export const ALL_REMOTE_SOURCES = ['remoteok', 'remotive', 'arbeitnow', 'himalayas', 'jobicy'];

function toIso(val) {
    if (!val) return null;
    try {
        const d = typeof val === 'number'
            ? new Date(val > 1e12 ? val : val * 1000)
            : new Date(val);
        return Number.isNaN(d.getTime()) ? null : d.toISOString();
    } catch {
        return null;
    }
}

async function fetchRemoteOK({ includeDescription = false } = {}) {
    const res = await fetchJson('https://remoteok.com/api', { timeoutMs: 15000, retries: 2 });
    if (!res.ok || !Array.isArray(res.data)) return [];
    const nowIso = new Date().toISOString();
    return res.data
        .filter((j) => j && j.position && j.company)
        .map((j) => ({
            source: 'remoteok',
            jobId: String(j.id || j.slug),
            title: j.position || '',
            companyName: j.company || '',
            category: Array.isArray(j.tags) && j.tags[0] ? String(j.tags[0]) : null,
            tags: Array.isArray(j.tags) ? j.tags.map(String) : [],
            location: j.location || 'Worldwide / Remote',
            salaryMin: Number(j.salary_min) || null,
            salaryMax: Number(j.salary_max) || null,
            salaryCurrency: (j.salary_min || j.salary_max) ? 'USD' : null,
            employmentType: 'full-time',
            publishedAt: toIso(j.date || j.epoch),
            jobUrl: j.url || (j.slug ? `https://remoteok.com/remote-jobs/${j.slug}` : null),
            applyUrl: j.apply_url || j.url || null,
            descriptionText: includeDescription && j.description ? stripHtml(j.description) : null,
            scrapedAt: nowIso,
        }));
}

async function fetchRemotive({ includeDescription = false, maxPerSource = 100 } = {}) {
    const res = await fetchJson(`https://remotive.com/api/remote-jobs?limit=${Math.min(200, maxPerSource)}`, { timeoutMs: 15000, retries: 2 });
    if (!res.ok || !Array.isArray(res.data?.jobs)) return [];
    const nowIso = new Date().toISOString();
    return res.data.jobs.map((j) => ({
        source: 'remotive',
        jobId: String(j.id),
        title: j.title || '',
        companyName: String(j.company_name || '').trim(),
        category: j.category || null,
        tags: Array.isArray(j.tags) ? j.tags.map(String) : [],
        location: j.candidate_required_location || 'Worldwide',
        salaryMin: null,
        salaryMax: null,
        salaryCurrency: j.salary || null,
        employmentType: j.job_type || null,
        publishedAt: toIso(j.publication_date),
        jobUrl: j.url || null,
        applyUrl: j.url || null,
        descriptionText: includeDescription && j.description ? stripHtml(j.description) : null,
        scrapedAt: nowIso,
    }));
}

async function fetchArbeitnow({ includeDescription = false } = {}) {
    const res = await fetchJson('https://www.arbeitnow.com/api/job-board-api', { timeoutMs: 15000, retries: 2 });
    if (!res.ok || !Array.isArray(res.data?.data)) return [];
    const nowIso = new Date().toISOString();
    return res.data.data
        .filter((j) => j.remote === true || /\bremote\b/i.test(`${j.location || ''} ${j.title || ''}`))
        .map((j) => ({
            source: 'arbeitnow',
            jobId: String(j.slug),
            title: j.title || '',
            companyName: j.company_name || '',
            category: Array.isArray(j.tags) && j.tags[0] ? String(j.tags[0]) : null,
            tags: Array.isArray(j.tags) ? j.tags.map(String) : [],
            location: j.location || 'Remote',
            salaryMin: null,
            salaryMax: null,
            salaryCurrency: null,
            employmentType: Array.isArray(j.job_types) ? j.job_types.join(', ') : null,
            publishedAt: toIso(j.created_at),
            jobUrl: j.url || null,
            applyUrl: j.url || null,
            descriptionText: includeDescription && j.description ? stripHtml(j.description) : null,
            scrapedAt: nowIso,
        }));
}

async function fetchHimalayas({ includeDescription = false, maxPerSource = 100 } = {}) {
    const res = await fetchJson(`https://himalayas.app/jobs/api?limit=${Math.min(100, maxPerSource)}`, { timeoutMs: 15000, retries: 2 });
    if (!res.ok || !Array.isArray(res.data?.jobs)) return [];
    const nowIso = new Date().toISOString();
    return res.data.jobs.map((j) => ({
        source: 'himalayas',
        jobId: String(j.guid || j.applicationLink || j.title),
        title: j.title || '',
        companyName: j.companyName || '',
        category: Array.isArray(j.categories) && j.categories[0] ? String(j.categories[0]) : null,
        tags: Array.isArray(j.categories) ? j.categories.map(String) : [],
        location: Array.isArray(j.locationRestrictions) && j.locationRestrictions.length > 0
            ? j.locationRestrictions.join(', ')
            : 'Worldwide',
        salaryMin: Number(j.minSalary) || null,
        salaryMax: Number(j.maxSalary) || null,
        salaryCurrency: j.currency || null,
        employmentType: j.employmentType || null,
        publishedAt: toIso(j.pubDate),
        jobUrl: j.guid || j.applicationLink || null,
        applyUrl: j.applicationLink || j.guid || null,
        descriptionText: includeDescription ? stripHtml(j.description || j.excerpt || '') : null,
        scrapedAt: nowIso,
    }));
}

async function fetchJobicy({ includeDescription = false, maxPerSource = 50 } = {}) {
    const res = await fetchJson(`https://jobicy.com/api/v2/remote-jobs?count=${Math.min(50, maxPerSource)}`, { timeoutMs: 15000, retries: 2 });
    if (!res.ok || !Array.isArray(res.data?.jobs)) return [];
    const nowIso = new Date().toISOString();
    return res.data.jobs.map((j) => ({
        source: 'jobicy',
        jobId: String(j.id),
        title: j.jobTitle || '',
        companyName: j.companyName || '',
        category: Array.isArray(j.jobIndustry) ? j.jobIndustry.join(', ') : (j.jobIndustry || null),
        tags: Array.isArray(j.jobIndustry) ? j.jobIndustry.map(String) : [],
        location: j.jobGeo || 'Anywhere',
        salaryMin: Number(j.annualSalaryMin) || null,
        salaryMax: Number(j.annualSalaryMax) || null,
        salaryCurrency: j.salaryCurrency || null,
        employmentType: Array.isArray(j.jobType) ? j.jobType.join(', ') : (j.jobType || null),
        publishedAt: toIso(j.pubDate),
        jobUrl: j.url || null,
        applyUrl: j.url || null,
        descriptionText: includeDescription ? stripHtml(j.jobDescription || j.jobExcerpt || '') : null,
        scrapedAt: nowIso,
    }));
}

const SOURCE_FETCHERS = {
    remoteok: fetchRemoteOK,
    remotive: fetchRemotive,
    arbeitnow: fetchArbeitnow,
    himalayas: fetchHimalayas,
    jobicy: fetchJobicy,
};

export async function fetchRemoteJobsFeed({
    sources = ALL_REMOTE_SOURCES,
    keywords = [],
    excludeKeywords = [],
    categories = [],
    locations = [],
    postedWithinDays = 0,
    includeDescription = false,
    maxItems = 200,
} = {}) {
    const enabled = (Array.isArray(sources) && sources.length > 0 ? sources : ALL_REMOTE_SOURCES)
        .map((s) => String(s).toLowerCase().trim())
        .filter((s) => SOURCE_FETCHERS[s]);

    const rawGroups = await Promise.all(
        enabled.map(async (src) => {
            try {
                const jobs = await SOURCE_FETCHERS[src]({ includeDescription, maxPerSource: maxItems });
                return { source: src, jobs };
            } catch {
                return { source: src, jobs: [] };
            }
        }),
    );

    const kwList = (Array.isArray(keywords) ? keywords : []).map((k) => String(k).toLowerCase().trim()).filter(Boolean);
    const exList = (Array.isArray(excludeKeywords) ? excludeKeywords : []).map((k) => String(k).toLowerCase().trim()).filter(Boolean);
    const catList = (Array.isArray(categories) ? categories : []).map((c) => String(c).toLowerCase().trim()).filter(Boolean);
    const locList = (Array.isArray(locations) ? locations : []).map((l) => String(l).toLowerCase().trim()).filter(Boolean);
    const cutoff = postedWithinDays > 0 ? Date.now() - postedWithinDays * 86400000 : 0;

    // Interleave across sources so multi-source queries always return balanced variety
    const seen = new Set();
    const out = [];
    const maxLen = Math.max(0, ...rawGroups.map((g) => g.jobs.length));

    for (let i = 0; i < maxLen && out.length < maxItems; i++) {
        for (const g of rawGroups) {
            const job = g.jobs[i];
            if (!job) continue;
            const dedupeKey = `${job.companyName.toLowerCase().trim()}|${job.title.toLowerCase().trim()}`;
            if (seen.has(dedupeKey)) continue;

            if (cutoff > 0 && job.publishedAt) {
                const ts = Date.parse(job.publishedAt);
                if (!Number.isNaN(ts) && ts < cutoff) continue;
            }
            if (kwList.length > 0) {
                const hay = `${job.title} ${job.companyName} ${job.category || ''} ${job.tags.join(' ')} ${job.descriptionText || ''}`.toLowerCase();
                if (!kwList.some((k) => hay.includes(k))) continue;
            }
            if (exList.length > 0) {
                const tLow = job.title.toLowerCase();
                if (exList.some((k) => tLow.includes(k))) continue;
            }
            if (catList.length > 0) {
                const cHay = `${job.category || ''} ${job.tags.join(' ')}`.toLowerCase();
                if (!catList.some((c) => cHay.includes(c))) continue;
            }
            if (locList.length > 0) {
                const lHay = `${job.location || ''}`.toLowerCase();
                if (!locList.some((l) => lHay.includes(l))) continue;
            }

            seen.add(dedupeKey);
            out.push(job);
            if (out.length >= maxItems) break;
        }
    }

    const bySource = {};
    for (const j of out) bySource[j.source] = (bySource[j.source] || 0) + 1;

    return { items: out, bySource };
}
