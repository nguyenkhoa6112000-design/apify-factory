import { fetchJson } from './http.mjs';

const GAMMA_BASE = 'https://gamma-api.polymarket.com';

function parseJsonArray(val) {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string' && val.trim().startsWith('[')) {
        try {
            const parsed = JSON.parse(val);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }
    return [];
}

function parseNum(v) {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

function normalizePolymarketMarket(m, ev = null) {
    const outcomes = parseJsonArray(m.outcomes).map((o) => String(o));
    const prices = parseJsonArray(m.outcomePrices).map(parseNum);
    const yesIdx = outcomes.findIndex((o) => o.toLowerCase() === 'yes');
    const noIdx = outcomes.findIndex((o) => o.toLowerCase() === 'no');
    const yesPrice = yesIdx >= 0 ? prices[yesIdx] : (prices[0] ?? null);
    const noPrice = noIdx >= 0 ? prices[noIdx] : (prices[1] ?? (yesPrice !== null ? Number((1 - yesPrice).toFixed(4)) : null));
    const bestBid = parseNum(m.bestBid);
    const bestAsk = parseNum(m.bestAsk);
    const spread = parseNum(m.spread) ?? (bestBid !== null && bestAsk !== null ? Number((bestAsk - bestBid).toFixed(4)) : null);
    const volume = parseNum(m.volumeNum) ?? parseNum(m.volume) ?? 0;
    const volume24h = parseNum(m.volume24hr) ?? 0;
    const liquidity = parseNum(m.liquidityNum) ?? parseNum(m.liquidity) ?? 0;
    const tags = Array.isArray(ev?.tags) ? ev.tags.map((t) => t.label || t.slug).filter(Boolean) : [];
    const eventSlug = ev?.slug || m.slug || '';

    return {
        platform: 'polymarket',
        marketId: String(m.id || ''),
        conditionId: m.conditionId || null,
        eventId: ev?.id ? String(ev.id) : null,
        eventSlug: eventSlug || null,
        eventTitle: ev?.title || null,
        question: m.question || m.groupItemTitle || ev?.title || '',
        slug: m.slug || null,
        category: ev?.category || tags[0] || null,
        tags,
        active: Boolean(m.active),
        closed: Boolean(m.closed),
        outcomes,
        yesPrice,
        noPrice,
        impliedProbabilityPct: yesPrice !== null ? Number((yesPrice * 100).toFixed(2)) : null,
        bestBid,
        bestAsk,
        spread,
        volume: Number(volume.toFixed(2)),
        volume24h: Number(volume24h.toFixed(2)),
        liquidity: Number(liquidity.toFixed(2)),
        endDate: m.endDate || ev?.endDate || null,
        resolutionSource: m.resolutionSource || ev?.resolutionSource || null,
        marketUrl: eventSlug ? `https://polymarket.com/event/${encodeURIComponent(eventSlug)}` : null,
        scrapedAt: new Date().toISOString(),
    };
}

export async function fetchPolymarketMarkets({
    activeOnly = true,
    orderBy = 'volume24hr',
    tags = [],
    search = '',
    minVolume = 0,
    minVolume24h = 0,
    minLiquidity = 0,
    maxItems = 200,
    maxPages = 8,
} = {}) {
    const out = [];
    const seen = new Set();
    const tagSet = new Set(tags.map((t) => String(t).toLowerCase().trim()).filter(Boolean));
    const searchLower = String(search || '').toLowerCase().trim();
    const limit = 100;
    const validOrders = new Set(['volume24hr', 'volume', 'liquidity', 'startDate', 'endDate']);
    const order = validOrders.has(orderBy) ? orderBy : 'volume24hr';

    for (let page = 0; page < maxPages && out.length < maxItems; page++) {
        const params = new URLSearchParams({
            limit: String(limit),
            offset: String(page * limit),
            order,
            ascending: 'false',
        });
        if (activeOnly) {
            params.set('active', 'true');
            params.set('closed', 'false');
        }

        const res = await fetchJson(`${GAMMA_BASE}/events?${params.toString()}`, { timeoutMs: 15000, retries: 2 });
        if (!res.ok || !Array.isArray(res.data) || res.data.length === 0) break;

        for (const ev of res.data) {
            const evTags = Array.isArray(ev.tags) ? ev.tags.map((t) => String(t.label || t.slug || '').toLowerCase()) : [];
            if (tagSet.size > 0) {
                const evCat = String(ev.category || '').toLowerCase();
                const hit = evTags.some((t) => tagSet.has(t)) || tagSet.has(evCat);
                if (!hit) continue;
            }

            const markets = Array.isArray(ev.markets) ? ev.markets : [];
            for (const m of markets) {
                if (activeOnly && (m.closed || m.active === false)) continue;
                const row = normalizePolymarketMarket(m, ev);
                if (!row.marketId || seen.has(row.marketId)) continue;
                if (minVolume > 0 && row.volume < minVolume) continue;
                if (minVolume24h > 0 && row.volume24h < minVolume24h) continue;
                if (minLiquidity > 0 && row.liquidity < minLiquidity) continue;
                if (searchLower) {
                    const hay = `${row.eventTitle || ''} ${row.question} ${row.category || ''} ${row.tags.join(' ')}`.toLowerCase();
                    if (!hay.includes(searchLower)) continue;
                }
                seen.add(row.marketId);
                out.push(row);
                if (out.length >= maxItems) break;
            }
            if (out.length >= maxItems) break;
        }

        if (res.data.length < limit) break;
    }

    return out;
}
