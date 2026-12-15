import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { ALL_REMOTE_SOURCES, fetchRemoteJobsFeed } from './lib/remote-jobs-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    sources: Array.isArray(input.sources) && input.sources.length > 0 ? input.sources : ALL_REMOTE_SOURCES,
    keywords: Array.isArray(input.keywords) ? input.keywords : [],
    excludeKeywords: Array.isArray(input.excludeKeywords) ? input.excludeKeywords : [],
    categories: Array.isArray(input.categories) ? input.categories : [],
    locations: Array.isArray(input.locations) ? input.locations : [],
    postedWithinDays: Number(input.postedWithinDays) || 0,
    includeDescription: Boolean(input.includeDescription),
    maxItems: Math.max(1, Number(input.maxItems) || 200),
};

logInfo('Starting Remote Jobs Feed API', { sources: opts.sources, maxItems: opts.maxItems });

const { items, bySource } = await fetchRemoteJobsFeed(opts);

for (let i = 0; i < items.length; i += 50) {
    await pushItems(items.slice(i, i + 50));
}

await setSummary('OUTPUT', {
    platform: 'remote-jobs-feed',
    sourcesRequested: opts.sources,
    bySource,
    totalReturned: items.length,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, sample: local[0] || null, bySource }));
}

await exitRuntime(`Done: returned ${items.length} deduplicated remote jobs across ${Object.keys(bySource).length} boards.`);
