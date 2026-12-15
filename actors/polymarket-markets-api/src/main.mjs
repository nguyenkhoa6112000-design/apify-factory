import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { fetchPolymarketMarkets } from './lib/polymarket-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    activeOnly: input.activeOnly !== false,
    orderBy: input.orderBy || 'volume24hr',
    tags: Array.isArray(input.tags) ? input.tags : [],
    search: input.search || '',
    minVolume: Number(input.minVolume) || 0,
    minVolume24h: Number(input.minVolume24h) || 0,
    minLiquidity: Number(input.minLiquidity) || 0,
    maxItems: Math.max(1, Number(input.maxItems) || 200),
    maxPages: Math.max(1, Number(input.maxPages) || 8),
};

logInfo('Starting Polymarket Prediction Markets API', opts);

const markets = await fetchPolymarketMarkets(opts);

for (let i = 0; i < markets.length; i += 50) {
    await pushItems(markets.slice(i, i + 50));
}

const categoriesCount = {};
for (const m of markets) {
    const c = m.category || 'Other';
    categoriesCount[c] = (categoriesCount[c] || 0) + 1;
}

await setSummary('OUTPUT', {
    platform: 'polymarket',
    totalReturned: markets.length,
    categoriesCount,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const items = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: items.length, sample: items[0] || null }));
}

await exitRuntime(`Done: returned ${markets.length} live Polymarket markets.`);
