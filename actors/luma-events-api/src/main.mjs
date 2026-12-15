import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { DEFAULT_LUMA_CITIES, fetchLumaEvents } from './lib/luma-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    cities: Array.isArray(input.cities) && input.cities.length > 0 ? input.cities : DEFAULT_LUMA_CITIES,
    keywords: Array.isArray(input.keywords) ? input.keywords : [],
    freeOnly: Boolean(input.freeOnly),
    onlineOnly: Boolean(input.onlineOnly),
    offlineOnly: Boolean(input.offlineOnly),
    maxPerCity: Math.max(10, Number(input.maxPerCity) || 100),
    maxItems: Math.max(1, Number(input.maxItems) || 200),
};

logInfo('Starting Luma Events API Scraper', opts);

const { items, citiesQueried } = await fetchLumaEvents(opts);

for (let i = 0; i < items.length; i += 50) {
    await pushItems(items.slice(i, i + 50));
}

const byCity = {};
for (const ev of items) {
    const key = ev.citySlug || 'unknown';
    byCity[key] = (byCity[key] || 0) + 1;
}

await setSummary('OUTPUT', {
    platform: 'luma',
    citiesQueried,
    totalReturned: items.length,
    byCity,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, sample: local[0] || null, byCity }));
}

await exitRuntime(`Done: returned ${items.length} Luma events across ${citiesQueried.length} cities.`);
