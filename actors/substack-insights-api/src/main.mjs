import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import {
    DEFAULT_SUBSTACK_CATEGORIES,
    DEFAULT_SUBSTACK_PUBLICATIONS,
    fetchSubstackLeaderboards,
    fetchSubstackPosts,
} from './lib/substack-adapter.mjs';

await initRuntime();

const input = await getInput();
const mode = input.mode === 'posts' ? 'posts' : 'leaderboard';
const maxItems = Math.max(1, Number(input.maxItems) || 100);
const search = input.search || '';

logInfo('Starting Substack Insights API', { mode, maxItems, search });

let items = [];
if (mode === 'posts') {
    items = await fetchSubstackPosts({
        publications: Array.isArray(input.publications) && input.publications.length > 0
            ? input.publications
            : DEFAULT_SUBSTACK_PUBLICATIONS,
        sort: input.sort === 'top' ? 'top' : 'new',
        search,
        maxPerPublication: Math.max(5, Number(input.maxPerPublication) || 25),
        maxItems,
    });
} else {
    items = await fetchSubstackLeaderboards({
        categories: Array.isArray(input.categories) && input.categories.length > 0
            ? input.categories
            : DEFAULT_SUBSTACK_CATEGORIES,
        ranking: input.ranking === 'trending' ? 'trending' : 'paid',
        maxPagesPerCategory: Math.max(1, Number(input.maxPagesPerCategory) || 2),
        search,
        maxItems,
    });
}

for (let i = 0; i < items.length; i += 50) {
    await pushItems(items.slice(i, i + 50));
}

await setSummary('OUTPUT', {
    platform: 'substack',
    mode,
    totalReturned: items.length,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, sample: local[0] || null }));
}

await exitRuntime(`Done: returned ${items.length} Substack ${mode === 'posts' ? 'posts' : 'leaderboard publications'}.`);
