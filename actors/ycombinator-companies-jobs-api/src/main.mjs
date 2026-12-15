import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { fetchYCCompanies, fetchYCJobs } from './lib/yc-adapter.mjs';

await initRuntime();

const input = await getInput();
const mode = ['companies', 'jobs', 'both'].includes(input.mode) ? input.mode : 'companies';
const maxItems = Math.max(1, Number(input.maxItems) || 200);

logInfo('Starting Y Combinator Companies & Jobs API', { mode, maxItems });

let items = [];
let companiesCount = 0;
let jobsCount = 0;

if (mode === 'companies' || mode === 'both') {
    const companies = await fetchYCCompanies({
        batches: Array.isArray(input.batches) ? input.batches : [],
        industries: Array.isArray(input.industries) ? input.industries : [],
        tags: Array.isArray(input.tags) ? input.tags : [],
        status: input.status || '',
        hiringOnly: Boolean(input.hiringOnly),
        topCompaniesOnly: Boolean(input.topCompaniesOnly),
        minTeamSize: Number(input.minTeamSize) || 0,
        locations: Array.isArray(input.locations) ? input.locations : [],
        search: input.search || '',
        maxItems: mode === 'both' ? Math.ceil(maxItems / 2) : maxItems,
    });
    companiesCount = companies.length;
    items.push(...companies);
}

if (mode === 'jobs' || mode === 'both') {
    const jobs = await fetchYCJobs({
        jobRoles: Array.isArray(input.jobRoles) ? input.jobRoles : [],
        locations: Array.isArray(input.locations) ? input.locations : [],
        search: input.search || '',
        maxItems: mode === 'both' ? Math.max(1, maxItems - items.length) : maxItems,
    });
    jobsCount = jobs.length;
    items.push(...jobs);
}

items = items.slice(0, maxItems);

for (let i = 0; i < items.length; i += 50) {
    await pushItems(items.slice(i, i + 50));
}

await setSummary('OUTPUT', {
    platform: 'ycombinator',
    mode,
    companiesCount,
    jobsCount,
    totalReturned: items.length,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, sample: local[0] || null, companiesCount, jobsCount }));
}

await exitRuntime(`Done: returned ${items.length} Y Combinator records (companies=${companiesCount}, jobs=${jobsCount}).`);
