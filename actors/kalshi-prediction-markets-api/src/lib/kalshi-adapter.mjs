import { fetchJson } from './http.mjs';

const KALSHI_BASE = 'https://api.elections.kalshi.com/trade-api/v2';

function parseNum(v) {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

function normalizeMarket(m, eventMeta = null) {
    const yesBid = parseNum(m.yes_bid_dollars);
    const yesAsk = parseNum(m.yes_ask_dollars);
    const noBid = parseNum(m.no_bid_dollars);
    const noAsk = parseNum(m.no_ask_dollars);
    const lastPrice = parseNum(m.last_price_dollars);
    const midPrice = yesBid !== null && yesAsk !== null ? Number(((yesBid + yesAsk) / 2).toFixed(4)) : lastPrice;
    const spread = yesBid !== null && yesAsk !== null ? Number((yesAsk - yesBid).toFixed(4)) : null;
    const volume = parseNum(m.volume_fp) ?? parseNum(m.volume) ?? 0;
    const volume24h = parseNum(m.volume_24h_fp) ?? parseNum(m.volume_24h) ?? 0;
    const openInterest = parseNum(m.open_interest_fp) ?? parseNum(m.open_interest) ?? 0;
    const eventTicker = m.event_ticker || eventMeta?.event_ticker || null;
    const seriesTicker = eventMeta?.series_ticker || null;

    return {
        platform: 'kalshi',
        ticker: m.ticker,
        eventTicker,
        seriesTicker,
        category: eventMeta?.category || null,
        eventTitle: eventMeta?.title || null,
        title: m.title || m.yes_sub_title || '',
        yesSubTitle: m.yes_sub_title || null,
        noSubTitle: m.no_sub_title || null,
        status: m.status || null,
        yesBid,
        yesAsk,
        noBid,
        noAsk,
        lastPrice,
        midPrice,
        impliedProbabilityPct: midPrice !== null ? Number((midPrice * 100).toFixed(2)) : null,
        spread,
        volume,
        volume24h,
        openInterest,
        openTime: m.open_time || null,
        closeTime: m.close_time || null,
        expirationTime: m.expected_expiration_time || m.latest_expiration_time || null,
        result: m.result || null,
        rulesPrimary: m.rules_primary || null,
        marketUrl: eventTicker ? `https://kalshi.com/markets/${encodeURIComponent(eventTicker.toLowerCase())}` : null,
        isMultivariate: Boolean(m.mve_collection_ticker || (Array.isArray(m.mve_selected_legs) && m.mve_selected_legs.length > 0)),
        scrapedAt: new Date().toISOString(),
    };
}

export async function fetchKalshiMarkets({
    status = 'open',
    categories = [],
    seriesTicker = '',
    eventTicker = '',
    search = '',
    minVolume = 0,
    minVolume24h = 0,
    excludeMultivariate = true,
    maxItems = 200,
    maxPages = 15,
} = {}) {
    const items = [];
    const catSet = new Set(categories.map((c) => String(c).toLowerCase().trim()).filter(Boolean));
    const searchLower = String(search || '').toLowerCase().trim();
    let cursor = '';

    // Using /events?with_nested_markets=true gives real categories, clean event titles,
    // and naturally filters out noisy combo parlays while returning rich market odds.
    for (let page = 0; page < maxPages && items.length < maxItems; page++) {
        const params = new URLSearchParams();
        params.set('limit', '100');
        params.set('with_nested_markets', 'true');
        if (status && status !== 'all') params.set('status', status);
        if (seriesTicker) params.set('series_ticker', seriesTicker.trim());
        if (cursor) params.set('cursor', cursor);

        const url = eventTicker
            ? `${KALSHI_BASE}/events/${encodeURIComponent(eventTicker.trim())}?with_nested_markets=true`
            : `${KALSHI_BASE}/events?${params.toString()}`;

        const res = await fetchJson(url, { timeoutMs: 15000, retries: 2 });
        if (!res.ok || !res.data) break;

        const events = eventTicker
            ? (res.data.event ? [{ ...res.data.event, markets: res.data.markets || res.data.event.markets || [] }] : [])
            : (res.data.events || []);

        if (events.length === 0) break;

        for (const ev of events) {
            if (catSet.size > 0 && !catSet.has(String(ev.category || '').toLowerCase())) continue;
            const markets = Array.isArray(ev.markets) ? ev.markets : [];
            for (const m of markets) {
                const row = normalizeMarket(m, ev);
                if (excludeMultivariate && row.isMultivariate) continue;
                if (minVolume > 0 && (row.volume ?? 0) < minVolume) continue;
                if (minVolume24h > 0 && (row.volume24h ?? 0) < minVolume24h) continue;
                if (searchLower) {
                    const hay = `${row.eventTitle || ''} ${row.title} ${row.category || ''} ${row.ticker}`.toLowerCase();
                    if (!hay.includes(searchLower)) continue;
                }
                items.push(row);
                if (items.length >= maxItems) break;
            }
            if (items.length >= maxItems) break;
        }

        cursor = res.data.cursor || '';
        if (!cursor || eventTicker) break;
    }

    return items;
}
