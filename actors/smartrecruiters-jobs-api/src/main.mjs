import { initRuntime, getInput, pushItems, setSummary, logInfo, logWarn, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { mapWithConcurrency } from './lib/http.mjs';
import { DEFAULT_SLUGS, fetchSmartRecruitersBoard, matchesFilters } from './lib/ats-adapters.mjs';

await initRuntime();

const input = await getInput();
const rawCompanies = Array.isArray(input.companies) && input.companies.length > 0
    ? input.companies
    : DEFAULT_SLUGS.smartrecruiters;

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

logInfo('Starting SmartRecruiters Jobs API Scraper', { boards: rawCompanies.length, maxItems, remoteOnly: filters.remoteOnly });

const boardResults = await mapWithConcurrency(rawCompanies, 6, async (slug) => {
    const res = await fetchSmartRecruitersBoard(slug, { includeDescription, maxPerCompany: maxItems });
    if (!res.ok) logWarn(`Skipped board ${slug}`, { error: res.error, status: res.status });
    return res;
});

const seen = new Set();
const out = [];
let totalScanned = 0;

for (const b of boardResults) {
    if (!b.ok) continue;
    for (const job of b.jobs) {
        totalScanned++;
        const key = `${job.ats}:${job.companySlug}:${job.jobId}`;
        if (seen.has(key)) continue;
        if (!matchesFilters(job, filters)) continue;
        seen.add(key);
        out.push(job);
        if (out.length >= maxItems) break;
    }
    if (out.length >= maxItems) break;
}

for (let i = 0; i < out.length; i += 50) {
    await pushItems(out.slice(i, i + 50));
}

const summary = {
    ats: 'smartrecruiters',
    boardsRequested: rawCompanies.length,
    boardsSucceeded: boardResults.filter((b) => b.ok).length,
    totalScanned,
    totalReturned: out.length,
    finishedAt: new Date().toISOString(),
};
await setSummary('OUTPUT', summary);

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const items = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: items.length, sample: items[0] || null }));
}

await exitRuntime(`Done: returned ${out.length} SmartRecruiters jobs from ${summary.boardsSucceeded}/${summary.boardsRequested} boards.`);
