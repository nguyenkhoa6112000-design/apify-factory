import { fetchJson, mapWithConcurrency, stripHtml } from './http.mjs';
import { isSafePublicUrl } from './web-markdown-adapter.mjs';

function normalizeStoreOrigin(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const full = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    if (!isSafePublicUrl(full)) return null;
    try {
        const u = new URL(full);
        return { origin: u.origin, host: u.hostname.replace(/^www\./, '') };
    } catch {
        return null;
    }
}

function normalizeProduct(storeInfo, p, { includeDescription, scrapedAt }) {
    const variants = Array.isArray(p.variants) ? p.variants : [];
    const prices = variants.map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n >= 0);
    const comparePrices = variants
        .map((v) => Number(v.compare_at_price))
        .filter((n) => Number.isFinite(n) && n > 0);

    const priceMin = prices.length ? Math.min(...prices) : null;
    const priceMax = prices.length ? Math.max(...prices) : null;
    const compareAtPriceMax = comparePrices.length ? Math.max(...comparePrices) : null;
    const discountPct =
        compareAtPriceMax && priceMin !== null && compareAtPriceMax > priceMin
            ? Math.round(((compareAtPriceMax - priceMin) / compareAtPriceMax) * 100)
            : 0;

    const availableVariants = variants.filter((v) => v.available !== false).length;
    const tags = Array.isArray(p.tags)
        ? p.tags
        : typeof p.tags === 'string'
            ? p.tags.split(',').map((t) => t.trim()).filter(Boolean)
            : [];

    const images = Array.isArray(p.images) ? p.images : [];
    return {
        store: storeInfo.host,
        productId: String(p.id || ''),
        handle: p.handle || '',
        title: p.title || '',
        vendor: p.vendor || null,
        productType: p.product_type || null,
        priceMin,
        priceMax,
        compareAtPriceMax,
        discountPct,
        onSale: discountPct > 0,
        inStock: variants.length === 0 ? true : availableVariants > 0,
        availableVariants,
        totalVariants: variants.length,
        tags,
        imageUrl: images[0]?.src || null,
        imagesCount: images.length,
        publishedAt: p.published_at || null,
        updatedAt: p.updated_at || null,
        productUrl: `${storeInfo.origin}/products/${p.handle}`,
        descriptionText: includeDescription ? stripHtml(p.body_html || '').slice(0, 3000) : null,
        scrapedAt,
    };
}

export async function fetchShopifyProducts({
    stores = ['www.allbirds.com', 'colourpop.com'],
    collectionHandle = '',
    keywords = [],
    vendor = '',
    inStockOnly = false,
    onSaleOnly = false,
    minPrice = null,
    maxPrice = null,
    includeDescription = false,
    maxPagesPerStore = 3,
    maxItems = 100,
    concurrency = 3,
} = {}) {
    const storeList = (stores || []).map(normalizeStoreOrigin).filter(Boolean);
    const kwList = (keywords || []).map((k) => String(k).toLowerCase().trim()).filter(Boolean);
    const vendorFilter = String(vendor || '').toLowerCase().trim();
    const handleClean = String(collectionHandle || '').trim().replace(/^\/+|\/+$/g, '');
    const scrapedAt = new Date().toISOString();

    const perStoreBudget = Math.max(1, Math.ceil(maxItems / Math.max(1, storeList.length)));
    const pageLimit = Math.min(250, Math.max(30, perStoreBudget));

    const nested = await mapWithConcurrency(storeList, concurrency, async (storeInfo) => {
        const items = [];
        for (let page = 1; page <= maxPagesPerStore; page++) {
            const basePath = handleClean
                ? `/collections/${encodeURIComponent(handleClean)}/products.json`
                : `/products.json`;
            const url = `${storeInfo.origin}${basePath}?limit=${pageLimit}&page=${page}`;
            const res = await fetchJson(url, { timeoutMs: 15000, retries: 2 });
            if (!res.ok || !Array.isArray(res.data?.products) || res.data.products.length === 0) {
                break;
            }
            for (const raw of res.data.products) {
                const prod = normalizeProduct(storeInfo, raw, { includeDescription, scrapedAt });
                if (inStockOnly && !prod.inStock) continue;
                if (onSaleOnly && !prod.onSale) continue;
                if (vendorFilter && !(prod.vendor || '').toLowerCase().includes(vendorFilter)) continue;
                if (minPrice !== null && minPrice !== undefined && prod.priceMin !== null && prod.priceMin < Number(minPrice)) continue;
                if (maxPrice !== null && maxPrice !== undefined && prod.priceMin !== null && prod.priceMin > Number(maxPrice)) continue;
                if (kwList.length) {
                    const hay = `${prod.title} ${prod.vendor || ''} ${prod.productType || ''} ${prod.tags.join(' ')}`.toLowerCase();
                    if (!kwList.some((k) => hay.includes(k))) continue;
                }
                items.push(prod);
                if (items.length >= perStoreBudget) break;
            }
            if (items.length >= perStoreBudget || res.data.products.length < pageLimit) break;
        }
        return items;
    });

    return nested.flat().slice(0, maxItems);
}
