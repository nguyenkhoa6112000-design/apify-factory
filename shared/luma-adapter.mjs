import { fetchJson, fetchText, mapWithConcurrency } from './http.mjs';

const LUMA_API = 'https://api2.luma.com/discover/get-paginated-events';

export const DEFAULT_LUMA_CITIES = ['sf', 'nyc', 'london', 'singapore'];

async function resolveCityDirectory() {
    const res = await fetchText('https://lu.ma/discover', { timeoutMs: 12000, retries: 1 });
    const map = new Map();
    if (!res.ok || !res.text) return map;
    const m = res.text.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) return map;
    try {
        const parsed = JSON.parse(m[1]);
        const places = parsed?.props?.pageProps?.initialData?.places || [];
        for (const p of places) {
            const place = p?.place;
            if (!place?.slug) continue;
            map.set(String(place.slug).toLowerCase(), place.slug);
            if (place.name) map.set(String(place.name).toLowerCase(), place.slug);
        }
    } catch {
        // ignore parse errors
    }
    return map;
}

function normalizeCityInput(raw, dirMap) {
    const s = String(raw || '').trim();
    if (!s) return '';
    try {
        if (/^https?:\/\//i.test(s)) {
            const u = new URL(s);
            const seg = u.pathname.split('/').filter(Boolean)[0] || '';
            return seg.toLowerCase();
        }
    } catch {}
    const low = s.toLowerCase();
    if (dirMap.has(low)) return dirMap.get(low);
    const aliases = {
        'san francisco': 'sf',
        'new york': 'nyc',
        'new york city': 'nyc',
        'los angeles': 'la',
        'hong kong': 'hongkong',
        'ho chi minh': 'ho-chi-minh-city',
        'saigon': 'ho-chi-minh-city',
        'kuala lumpur': 'kuala-lumpur',
    };
    return aliases[low] || low.replace(/\s+/g, '-');
}

function normalizeLumaEntry(entry, citySlug) {
    const ev = entry.event || {};
    const geo = ev.geo_address_info || {};
    const ticket = entry.ticket_info || {};
    const hosts = Array.isArray(entry.hosts) ? entry.hosts : [];
    const cal = entry.calendar || {};
    const slugUrl = ev.url || '';

    return {
        platform: 'luma',
        eventId: ev.api_id || entry.api_id || '',
        citySlug,
        name: ev.name || '',
        startAt: ev.start_at || entry.start_at || null,
        endAt: ev.end_at || null,
        timezone: ev.timezone || null,
        locationType: ev.location_type || null,
        city: geo.city || entry.featured_city?.name || null,
        region: geo.region || null,
        country: geo.country || null,
        countryCode: geo.country_code || null,
        fullAddress: geo.full_address || geo.city_state || null,
        latitude: ev.coordinate?.latitude ?? null,
        longitude: ev.coordinate?.longitude ?? null,
        calendarName: cal.name || null,
        calendarSlug: cal.slug || null,
        hostNames: hosts.map((h) => h.name).filter(Boolean),
        guestCount: Number(entry.guest_count) || 0,
        ticketCount: Number(entry.ticket_count) || 0,
        isFree: ticket.is_free !== undefined ? Boolean(ticket.is_free) : null,
        priceCents: ticket.price?.cents ?? null,
        currency: ticket.price?.currency || null,
        isSoldOut: Boolean(ticket.is_sold_out),
        spotsRemaining: ticket.spots_remaining ?? null,
        waitlistActive: Boolean(entry.waitlist_active || ev.waitlist_enabled),
        coverUrl: ev.cover_url || null,
        eventUrl: slugUrl ? (slugUrl.startsWith('http') ? slugUrl : `https://lu.ma/${slugUrl}`) : null,
        scrapedAt: new Date().toISOString(),
    };
}

export async function fetchLumaEvents({
    cities = DEFAULT_LUMA_CITIES,
    keywords = [],
    freeOnly = false,
    onlineOnly = false,
    offlineOnly = false,
    maxPerCity = 100,
    maxItems = 200,
} = {}) {
    const rawCities = Array.isArray(cities) && cities.length > 0 ? cities : DEFAULT_LUMA_CITIES;
    const needsLookup = rawCities.some((c) => /\s/.test(String(c)));
    const dirMap = needsLookup ? await resolveCityDirectory() : new Map();
    const slugs = [...new Set(rawCities.map((c) => normalizeCityInput(c, dirMap)).filter(Boolean))];
    const kwList = (Array.isArray(keywords) ? keywords : []).map((k) => String(k).toLowerCase().trim()).filter(Boolean);

    const perCityResults = await mapWithConcurrency(slugs, 4, async (citySlug) => {
        const collected = [];
        let cursor = '';
        for (let page = 0; page < 5 && collected.length < maxPerCity; page++) {
            const params = new URLSearchParams({
                slug: citySlug,
                pagination_limit: String(Math.min(50, maxPerCity - collected.length)),
            });
            if (cursor) params.set('pagination_cursor', cursor);

            const res = await fetchJson(`${LUMA_API}?${params.toString()}`, { timeoutMs: 15000, retries: 2 });
            if (!res.ok || !Array.isArray(res.data?.entries) || res.data.entries.length === 0) break;

            for (const entry of res.data.entries) {
                collected.push(normalizeLumaEntry(entry, citySlug));
            }
            cursor = res.data.next_cursor || '';
            if (!res.data.has_more || !cursor) break;
        }
        return { citySlug, events: collected };
    });

    const seen = new Set();
    const out = [];
    for (const r of perCityResults) {
        for (const ev of r.events) {
            if (!ev.eventId || seen.has(ev.eventId)) continue;
            if (freeOnly && ev.isFree === false) continue;
            if (onlineOnly && ev.locationType !== 'online') continue;
            if (offlineOnly && ev.locationType !== 'offline') continue;
            if (kwList.length > 0) {
                const hay = `${ev.name} ${ev.calendarName || ''} ${ev.hostNames.join(' ')} ${ev.city || ''}`.toLowerCase();
                if (!kwList.some((k) => hay.includes(k))) continue;
            }
            seen.add(ev.eventId);
            out.push(ev);
            if (out.length >= maxItems) break;
        }
        if (out.length >= maxItems) break;
    }

    return { items: out, citiesQueried: slugs };
}
