import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { fetchShopifyProducts } from './lib/shopify-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    stores: Array.isArray(input.stores) && input.stores.length > 0 ? input.stores : ['www.allbirds.com', 'colourpop.com'],
    collectionHandle: input.collectionHandle || '',
    keywords: Array.isArray(input.keywords) ? input.keywords : [],
    vendor: input.vendor || '',
    inStockOnly: Boolean(input.inStockOnly),
    onSaleOnly: Boolean(input.onSaleOnly),
    includeDescription: Boolean(input.includeDescription),
    maxPagesPerStore: Math.max(1, Number(input.maxPagesPerStore) || 3),
    maxItems: Math.max(1, Number(input.maxItems) || 100),
};

logInfo('Starting Shopify Store Products & Pricing API', { stores: opts.stores, maxItems: opts.maxItems });

const items = await fetchShopifyProducts(opts);
for (let i = 0; i < items.length; i += 50) {
    await pushItems(items.slice(i, i + 50));
}

await setSummary('OUTPUT', {
    platform: 'shopify-store-products',
    storesRequested: opts.stores.length,
    totalReturned: items.length,
    onSaleCount: items.filter((x) => x.onSale).length,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, sample: local[0] || null }));
}

await exitRuntime(`Done: extracted ${items.length} Shopify product(s) across ${opts.stores.length} store(s).`);
