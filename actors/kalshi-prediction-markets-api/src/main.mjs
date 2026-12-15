import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { fetchKalshiMarkets } from './lib/kalshi-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    status: input.status || 'open',
    categories: Array.isArray(input.categories) ? input.categories : [],
    seriesTicker: input.seriesTicker || '',
    eventTicker: input.eventTicker || '',
    search: input.search || '',
    minVolume: Number(input.minVolume) || 0,
    minVolume24h: Number(input.minVolume24h) || 0,
    excludeMultivariate: input.excludeMultivariate !== false,
    maxItems: Math.max(1, Number(input.maxItems) || 200),
    maxPages: Math.max(1, Number(input.maxPages) || 10),
};

logInfo('Starting Kalshi Prediction Markets API', opts);

const markets = await fetchKalshiMarkets(opts);
markets.sort((a, b) => (b.volume24h || 0) - (a.volume24h || 0));

for (let i = 0; i < markets.length; i += 50) {
    await pushItems(markets.slice(i, i + 50));
}

const categoriesCount = {};
for (const m of markets) {
    const c = m.category || 'Unknown';
    categoriesCount[c] = (categoriesCount[c] || 0) + 1;
}

await setSummary('OUTPUT', {
    platform: 'kalshi',
    totalReturned: markets.length,
    categoriesCount,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const items = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: items.length, sample: items[0] || null }));
}

await exitRuntime(`Done: returned ${markets.length} Kalshi markets sorted by 24h volume.`);
