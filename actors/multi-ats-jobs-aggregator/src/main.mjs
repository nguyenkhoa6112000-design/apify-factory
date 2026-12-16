import { initRuntime, getInput, pushItems, setSummary, logInfo, logWarn, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { mapWithConcurrency } from './lib/http.mjs';
import {
    COMPANY_PRESETS,
    fetchGreenhouseBoard,
    fetchAshbyBoard,
    fetchLeverBoard,
    fetchSmartRecruitersBoard,
    matchesFilters,
} from './lib/ats-adapters.mjs';

await initRuntime();

const input = await getInput();
const allowed = new Set(['greenhouse', 'ashby', 'lever', 'smartrecruiters']);
const sources = (Array.isArray(input.sources) && input.sources.length > 0
    ? input.sources
    : ['greenhouse', 'ashby', 'lever', 'smartrecruiters']
).map((s) => String(s).toLowerCase().trim()).filter((s) => allowed.has(s));

const maxItems = Math.max(1, Number(input.maxItems) || 200);
const includeDescription = Boolean(input.includeDescription);

const queryTokens = typeof input.searchQuery === 'string' && input.searchQuery.trim()
    ? input.searchQuery.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
const mergedKeywords = [
    ...queryTokens,
    ...(Array.isArray(input.keywords) ? input.keywords : []),
];

const filters = {
    keywords: mergedKeywords,
    excludeKeywords: Array.isArray(input.excludeKeywords) ? input.excludeKeywords : [],
    locations: Array.isArray(input.locations) ? input.locations : [],
    departments: Array.isArray(input.departments) ? input.departments : [],
    remoteOnly: Boolean(input.remoteOnly),
    hasSalaryOnly: Boolean(input.hasSalaryOnly),
    postedWithinDays: Number(input.postedWithinDays) || 0,
};

const customByAts = {
    greenhouse: Array.isArray(input.greenhouseCompanies) ? input.greenhouseCompanies.filter(Boolean) : [],
    ashby: Array.isArray(input.ashbyCompanies) ? input.ashbyCompanies.filter(Boolean) : [],
    lever: Array.isArray(input.leverCompanies) ? input.leverCompanies.filter(Boolean) : [],
    smartrecruiters: Array.isArray(input.smartrecruitersCompanies) ? input.smartrecruitersCompanies.filter(Boolean) : [],
};
const hasCustomBoards = Object.values(customByAts).some((arr) => arr.length > 0);

const rawPreset = typeof input.companyPreset === 'string' ? input.companyPreset.trim() : '';
let activePreset = 'custom';
if (rawPreset && rawPreset !== 'custom' && COMPANY_PRESETS[rawPreset]) {
    activePreset = rawPreset;
} else if (!rawPreset && !hasCustomBoards) {
    // Zero-config keyword search automatically sweeps all 123 verified boards!
    activePreset = mergedKeywords.length > 0 || filters.hasSalaryOnly || filters.remoteOnly
        ? 'all-verified-123'
        : 'top-ai-tech';
}

const dedupe = (list) => [...new Set(list.map((s) => String(s).trim()).filter(Boolean))];
const presetObj = COMPANY_PRESETS[activePreset] || { greenhouse: [], ashby: [], lever: [], smartrecruiters: [] };

const tasks = [];
for (const ats of sources) {
    const slugs = activePreset === 'custom'
        ? dedupe(customByAts[ats])
        : dedupe([...(presetObj[ats] || []), ...customByAts[ats]]);
    for (const slug of slugs) tasks.push({ ats, slug });
}

logInfo('Starting Multi-ATS Jobs Aggregator', {
    companyPreset: activePreset,
    sources,
    boards: tasks.length,
    keywords: mergedKeywords,
    remoteOnly: filters.remoteOnly,
    hasSalaryOnly: filters.hasSalaryOnly,
    postedWithinDays: filters.postedWithinDays,
    maxItems,
});

const perBoardCap = Math.max(25, Math.min(150, Math.ceil((maxItems * 2) / Math.max(1, tasks.length))));
const concurrency = tasks.length > 40 ? 14 : 10;

const results = await mapWithConcurrency(tasks, concurrency, async ({ ats, slug }) => {
    let res;
    if (ats === 'greenhouse') res = await fetchGreenhouseBoard(slug, { includeDescription });
    else if (ats === 'ashby') res = await fetchAshbyBoard(slug, { includeDescription });
    else if (ats === 'lever') res = await fetchLeverBoard(slug, { includeDescription });
    else res = await fetchSmartRecruitersBoard(slug, { maxPerCompany: perBoardCap });
    if (!res.ok) logWarn(`Skipped ${ats}:${slug}`, { error: res.error, status: res.status });
    return { ats, ...res };
});

const sortBy = input.sortBy === 'newest' || (input.sortBy !== 'balanced' && filters.postedWithinDays > 0)
    ? 'newest'
    : 'balanced';

const seen = new Set();
const out = [];
let totalMatched = 0;

if (sortBy === 'newest') {
    const allMatched = [];
    for (const r of results) {
        if (!r.ok) continue;
        for (const job of r.jobs) {
            if (!matchesFilters(job, filters)) continue;
            const key = `${job.ats}:${job.companySlug}:${job.jobId}`;
            if (seen.has(key)) continue;
            seen.add(key);
            allMatched.push(job);
        }
    }
    totalMatched = allMatched.length;
    allMatched.sort((a, b) => (Date.parse(b.publishedAt || '') || 0) - (Date.parse(a.publishedAt || '') || 0));
    out.push(...allMatched.slice(0, maxItems));
} else {
    // Round-robin interleave across ATS boards so capped runs get balanced multi-company diversity
    const buckets = results.filter((r) => r.ok && r.jobs.length > 0).map((r) => {
        const filtered = r.jobs.filter((j) => matchesFilters(j, filters));
        totalMatched += filtered.length;
        return { ats: r.ats, jobs: filtered, idx: 0 };
    });

    let added = true;
    while (out.length < maxItems && added) {
        added = false;
        for (const bucket of buckets) {
            while (bucket.idx < bucket.jobs.length) {
                const job = bucket.jobs[bucket.idx++];
                const key = `${job.ats}:${job.companySlug}:${job.jobId}`;
                if (seen.has(key)) continue;
                seen.add(key);
                out.push(job);
                added = true;
                break;
            }
            if (out.length >= maxItems) break;
        }
    }
}

for (let i = 0; i < out.length; i += 50) {
    await pushItems(out.slice(i, i + 50));
}

const byAts = {};
for (const j of out) byAts[j.ats] = (byAts[j.ats] || 0) + 1;

const summary = {
    companyPreset: activePreset,
    sortBy,
    sources,
    boardsRequested: tasks.length,
    boardsSucceeded: results.filter((r) => r.ok).length,
    totalMatched,
    totalReturned: out.length,
    byAts,
    finishedAt: new Date().toISOString(),
};
await setSummary('OUTPUT', summary);

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const items = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({
        count: items.length,
        totalMatched,
        boardsSucceeded: summary.boardsSucceeded,
        atsList: Object.keys(byAts).sort(),
        sample: items[0] || null,
    }));
}

await exitRuntime(`Done: returned ${out.length}/${totalMatched} matched jobs across ${summary.boardsSucceeded}/${summary.boardsRequested} boards (${Object.keys(byAts).join(', ') || 'none'}).`);
