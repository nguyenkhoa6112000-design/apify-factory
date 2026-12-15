import { fetchJson, fetchText, mapWithConcurrency } from './http.mjs';

const YC_COMPANIES_URL = 'https://yc-oss.github.io/api/companies/all.json';

function decodeHtmlAttr(s) {
    return s
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
}

export async function fetchYCCompanies({
    batches = [],
    industries = [],
    tags = [],
    status = '',
    hiringOnly = false,
    topCompaniesOnly = false,
    minTeamSize = 0,
    locations = [],
    search = '',
    maxItems = 200,
} = {}) {
    const res = await fetchJson(YC_COMPANIES_URL, { timeoutMs: 25000, retries: 2 });
    if (!res.ok || !Array.isArray(res.data)) return [];

    const batchSet = new Set((Array.isArray(batches) ? batches : []).map((b) => String(b).toLowerCase().trim()).filter(Boolean));
    const indList = (Array.isArray(industries) ? industries : []).map((i) => String(i).toLowerCase().trim()).filter(Boolean);
    const tagList = (Array.isArray(tags) ? tags : []).map((t) => String(t).toLowerCase().trim()).filter(Boolean);
    const locList = (Array.isArray(locations) ? locations : []).map((l) => String(l).toLowerCase().trim()).filter(Boolean);
    const statusLow = String(status || '').toLowerCase().trim();
    const searchLow = String(search || '').toLowerCase().trim();
    const nowIso = new Date().toISOString();

    const filtered = [];
    for (const c of res.data) {
        if (batchSet.size > 0 && !batchSet.has(String(c.batch || '').toLowerCase())) continue;
        if (statusLow && String(c.status || '').toLowerCase() !== statusLow) continue;
        if (hiringOnly && !c.isHiring) continue;
        if (topCompaniesOnly && !c.top_company) continue;
        if (minTeamSize > 0 && (Number(c.team_size) || 0) < minTeamSize) continue;

        const cInds = `${c.industry || ''} ${c.subindustry || ''} ${(c.industries || []).join(' ')}`.toLowerCase();
        if (indList.length > 0 && !indList.some((i) => cInds.includes(i))) continue;

        const cTags = (c.tags || []).map((t) => String(t).toLowerCase()).join(' ');
        if (tagList.length > 0 && !tagList.some((t) => cTags.includes(t))) continue;

        const cLoc = `${c.all_locations || ''} ${(c.regions || []).join(' ')}`.toLowerCase();
        if (locList.length > 0 && !locList.some((l) => cLoc.includes(l))) continue;

        if (searchLow) {
            const hay = `${c.name || ''} ${c.one_liner || ''} ${c.long_description || ''} ${cInds} ${cTags}`.toLowerCase();
            if (!hay.includes(searchLow)) continue;
        }

        filtered.push({
            recordType: 'company',
            companyId: String(c.id),
            name: c.name || '',
            slug: c.slug || null,
            batch: c.batch || null,
            status: c.status || null,
            isHiring: Boolean(c.isHiring),
            topCompany: Boolean(c.top_company),
            teamSize: c.team_size ?? null,
            industry: c.industry || null,
            subindustry: c.subindustry || null,
            industries: Array.isArray(c.industries) ? c.industries : [],
            tags: Array.isArray(c.tags) ? c.tags : [],
            locations: c.all_locations || null,
            oneLiner: c.one_liner || null,
            longDescription: c.long_description || null,
            website: c.website || null,
            logoUrl: c.small_logo_thumb_url || null,
            ycUrl: c.url || (c.slug ? `https://www.ycombinator.com/companies/${c.slug}` : null),
            scrapedAt: nowIso,
        });
    }

    // Prefer newest batches & hiring/top companies when returning top N
    filtered.sort((a, b) => {
        const scoreA = (a.isHiring ? 2 : 0) + (a.topCompany ? 1 : 0);
        const scoreB = (b.isHiring ? 2 : 0) + (b.topCompany ? 1 : 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return Number(b.companyId) - Number(a.companyId);
    });

    return filtered.slice(0, maxItems);
}

const DEFAULT_YC_JOB_PATHS = [
    '/jobs',
    '/jobs/role/software-engineer',
    '/jobs/role/product-manager',
    '/jobs/location/remote',
];

export async function fetchYCJobs({
    jobRoles = [],
    locations = [],
    search = '',
    maxItems = 100,
} = {}) {
    const rolePaths = (Array.isArray(jobRoles) && jobRoles.length > 0)
        ? jobRoles.map((r) => `/jobs/role/${String(r).toLowerCase().trim().replace(/\s+/g, '-')}`)
        : DEFAULT_YC_JOB_PATHS;

    const pages = await mapWithConcurrency(rolePaths, 4, async (p) => {
        const res = await fetchText(`https://www.ycombinator.com${p}`, { timeoutMs: 15000, retries: 2 });
        if (!res.ok || !res.text) return [];
        const dp = res.text.match(/data-page="([^"]+)"/);
        if (!dp) return [];
        try {
            const parsed = JSON.parse(decodeHtmlAttr(dp[1]));
            return Array.isArray(parsed?.props?.jobPostings) ? parsed.props.jobPostings : [];
        } catch {
            return [];
        }
    });

    const locList = (Array.isArray(locations) ? locations : []).map((l) => String(l).toLowerCase().trim()).filter(Boolean);
    const searchLow = String(search || '').toLowerCase().trim();
    const nowIso = new Date().toISOString();
    const seen = new Set();
    const out = [];

    for (const list of pages) {
        for (const j of list) {
            const id = String(j.id || j.url || '');
            if (!id || seen.has(id)) continue;
            const locStr = String(j.location || '').toLowerCase();
            if (locList.length > 0 && !locList.some((l) => locStr.includes(l))) continue;
            if (searchLow) {
                const hay = `${j.title || ''} ${j.companyName || ''} ${j.prettyRole || ''} ${j.roleSpecificType || ''} ${j.location || ''}`.toLowerCase();
                if (!hay.includes(searchLow)) continue;
            }
            seen.add(id);
            out.push({
                recordType: 'job',
                jobId: id,
                title: j.title || '',
                companyName: j.companyName || null,
                companyBatch: j.companyBatchName || null,
                companyOneLiner: j.companyOneLiner || null,
                role: j.prettyRole || j.role || null,
                roleSpecificType: j.roleSpecificType || null,
                employmentType: j.type || null,
                location: j.location || null,
                salaryRange: j.salaryRange || null,
                equityRange: j.equityRange || null,
                minExperience: j.minExperience || null,
                jobUrl: j.url ? `https://www.ycombinator.com${j.url}` : null,
                applyUrl: j.applyUrl || null,
                scrapedAt: nowIso,
            });
            if (out.length >= maxItems) break;
        }
        if (out.length >= maxItems) break;
    }

    return out;
}
