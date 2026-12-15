import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { fetchOddsDiff } from './lib/odds-diff-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    mode: input.mode === 'unified' ? 'unified' : 'matched',
    search: input.search || '',
    minMatchScore: input.minMatchScore !== undefined ? Number(input.minMatchScore) : 0.45,
    minAbsDiffPct: Number(input.minAbsDiffPct) || 0,
    maxMarketsPerVenue: Math.max(50, Number(input.maxMarketsPerVenue) || 500),
    maxItems: Math.max(1, Number(input.maxItems) || 100),
};

logInfo('Starting Kalshi vs Polymarket Odds Diff API', opts);

const { items, stats } = await fetchOddsDiff(opts);

for (let i = 0; i < items.length; i += 50) {
    await pushItems(items.slice(i, i + 50));
}

await setSummary('OUTPUT', {
    mode: opts.mode,
    ...stats,
    totalReturned: items.length,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, sample: local[0] || null, stats }));
}

await exitRuntime(`Done: returned ${items.length} ${opts.mode === 'matched' ? 'cross-venue odds pairs' : 'unified markets'} (Kalshi=${stats.kalshiScanned}, Polymarket=${stats.polymarketScanned}).`);
