import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { fetchGoogleNews } from './lib/google-news-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    mode: input.mode === 'topic' ? 'topic' : 'search',
    queries: Array.isArray(input.queries) && input.queries.length > 0 ? input.queries : ['artificial intelligence', 'semiconductors'],
    topic: input.topic || 'TECHNOLOGY',
    when: input.when ?? '7d',
    language: input.language || 'en',
    country: input.country || 'US',
    excludeKeywords: Array.isArray(input.excludeKeywords) ? input.excludeKeywords : [],
    maxItems: Math.max(1, Number(input.maxItems) || 50),
};

logInfo('Starting Google News Real-Time Headlines API', { mode: opts.mode, queries: opts.queries, country: opts.country });

const items = await fetchGoogleNews(opts);
for (let i = 0; i < items.length; i += 50) {
    await pushItems(items.slice(i, i + 50));
}

await setSummary('OUTPUT', {
    platform: 'google-news-headlines',
    mode: opts.mode,
    country: opts.country,
    language: opts.language,
    totalReturned: items.length,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, sample: local[0] || null }));
}

await exitRuntime(`Done: returned ${items.length} real-time Google News headlines.`);
