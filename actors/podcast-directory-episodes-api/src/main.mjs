import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { fetchPodcasts } from './lib/podcast-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    mode: input.mode === 'episodes' ? 'episodes' : 'shows',
    searchTerm: input.searchTerm ?? 'artificial intelligence',
    country: input.country || 'us',
    feedUrls: Array.isArray(input.feedUrls) ? input.feedUrls : [],
    onlyWithEmail: Boolean(input.onlyWithEmail),
    maxShows: Math.max(1, Number(input.maxShows) || 15),
    maxEpisodesPerShow: Math.max(1, Number(input.maxEpisodesPerShow) || 5),
    maxItems: Math.max(1, Number(input.maxItems) || 50),
};

logInfo('Starting Podcast Directory, Episodes & Host Email API', { mode: opts.mode, searchTerm: opts.searchTerm });

const items = await fetchPodcasts(opts);
for (let i = 0; i < items.length; i += 50) {
    await pushItems(items.slice(i, i + 50));
}

await setSummary('OUTPUT', {
    platform: 'podcast-directory-episodes',
    mode: opts.mode,
    searchTerm: opts.searchTerm,
    totalReturned: items.length,
    withHostEmail: items.filter((x) => Boolean(x.hostEmail)).length,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, withHostEmail: local.filter((x) => x.hostEmail).length, sample: local[0] || null }));
}

await exitRuntime(`Done: returned ${items.length} podcast record(s) (${items.filter((x) => x.hostEmail).length} with verified RSS host emails).`);
