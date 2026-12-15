import { initRuntime, getInput, pushItems, setSummary, logInfo, logWarn, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { mapWithConcurrency } from './lib/http.mjs';
import {
    DEFAULT_SLUGS,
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
const filters = {
    keywords: Array.isArray(input.keywords) ? input.keywords : [],
    excludeKeywords: Array.isArray(input.excludeKeywords) ? input.excludeKeywords : [],
    locations: Array.isArray(input.locations) ? input.locations : [],
    departments: Array.isArray(input.departments) ? input.departments : [],
    remoteOnly: Boolean(input.remoteOnly),
    postedWithinDays: Number(input.postedWithinDays) || 0,
};

const pickSlugs = (arr, key) => (Array.isArray(arr) && arr.length > 0 ? arr : DEFAULT_SLUGS[key]);

const tasks = [];
if (sources.includes('greenhouse')) {
    for (const slug of pickSlugs(input.greenhouseCompanies, 'greenhouse')) tasks.push({ ats: 'greenhouse', slug });
}
if (sources.includes('ashby')) {
    for (const slug of pickSlugs(input.ashbyCompanies, 'ashby')) tasks.push({ ats: 'ashby', slug });
}
if (sources.includes('lever')) {
    for (const slug of pickSlugs(input.leverCompanies, 'lever')) tasks.push({ ats: 'lever', slug });
}
if (sources.includes('smartrecruiters')) {
    for (const slug of pickSlugs(input.smartrecruitersCompanies, 'smartrecruiters')) tasks.push({ ats: 'smartrecruiters', slug });
}

logInfo('Starting Multi-ATS Jobs Aggregator', { sources, boards: tasks.length, maxItems });

const perBoardCap = Math.max(25, Math.ceil((maxItems * 1.5) / Math.max(1, tasks.length)));
const results = await mapWithConcurrency(tasks, 8, async ({ ats, slug }) => {
    let res;
    if (ats === 'greenhouse') res = await fetchGreenhouseBoard(slug, { includeDescription });
    else if (ats === 'ashby') res = await fetchAshbyBoard(slug, { includeDescription });
    else if (ats === 'lever') res = await fetchLeverBoard(slug, { includeDescription });
    else res = await fetchSmartRecruitersBoard(slug, { maxPerCompany: perBoardCap });
    if (!res.ok) logWarn(`Skipped ${ats}:${slug}`, { error: res.error, status: res.status });
    return { ats, ...res };
});

// Round-robin interleave across ATS boards so capped runs get balanced multi-platform diversity
const buckets = results.filter((r) => r.ok && r.jobs.length > 0).map((r) => ({
    ats: r.ats,
    jobs: r.jobs.filter((j) => matchesFilters(j, filters)),
    idx: 0,
}));

const seen = new Set();
const out = [];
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

for (let i = 0; i < out.length; i += 50) {
    await pushItems(out.slice(i, i + 50));
}

const byAts = {};
for (const j of out) byAts[j.ats] = (byAts[j.ats] || 0) + 1;

const summary = {
    sources,
    boardsRequested: tasks.length,
    boardsSucceeded: results.filter((r) => r.ok).length,
    totalReturned: out.length,
    byAts,
    finishedAt: new Date().toISOString(),
};
await setSummary('OUTPUT', summary);

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const items = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({
        count: items.length,
        atsList: Object.keys(byAts).sort(),
        sample: items[0] || null,
    }));
}

await exitRuntime(`Done: returned ${out.length} normalized jobs across ${Object.keys(byAts).join(', ') || 'none'}.`);
