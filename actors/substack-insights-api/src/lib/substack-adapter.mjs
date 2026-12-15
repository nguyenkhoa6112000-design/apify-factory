import { fetchJson, mapWithConcurrency } from './http.mjs';

const SUBSTACK_BASE = 'https://substack.com/api/v1';

export const DEFAULT_SUBSTACK_CATEGORIES = ['technology', 'business'];
export const DEFAULT_SUBSTACK_PUBLICATIONS = [
    'https://www.lennysnewsletter.com',
    'https://www.oneusefulthing.org',
];

function normalizePubOrigin(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) {
        try {
            const u = new URL(s);
            return u.origin;
        } catch {
            return '';
        }
    }
    if (s.includes('.')) return `https://${s.replace(/^\/+|\/+$/g, '')}`;
    return `https://${s}.substack.com`;
}

const BROWSER_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    Accept: 'application/json, text/plain, */*',
};

async function fetchCategoriesMap() {
    const res = await fetchJson(`${SUBSTACK_BASE}/categories`, { timeoutMs: 12000, retries: 2, headers: BROWSER_HEADERS });
    const bySlug = new Map();
    if (!res.ok || !Array.isArray(res.data)) return bySlug;
    for (const c of res.data) {
        if (c.slug) bySlug.set(String(c.slug).toLowerCase(), c);
        if (c.name) bySlug.set(String(c.name).toLowerCase(), c);
    }
    return bySlug;
}

export async function fetchSubstackLeaderboards({
    categories = DEFAULT_SUBSTACK_CATEGORIES,
    ranking = 'paid',
    maxPagesPerCategory = 2,
    search = '',
    maxItems = 100,
} = {}) {
    const catMap = await fetchCategoriesMap();
    const rawCats = Array.isArray(categories) && categories.length > 0 ? categories : DEFAULT_SUBSTACK_CATEGORIES;
    const validRank = ranking === 'trending' ? 'trending' : 'paid';
    const searchLower = String(search || '').toLowerCase().trim();

    const resolvedCats = rawCats
        .map((c) => {
            const low = String(c).toLowerCase().trim();
            if (/^\d+$/.test(low)) return { id: Number(low), slug: low, name: low };
            return catMap.get(low) || null;
        })
        .filter(Boolean);

    if (resolvedCats.length === 0) {
        resolvedCats.push({ id: 4, slug: 'technology', name: 'Technology' });
    }

    const results = await mapWithConcurrency(resolvedCats, 3, async (cat) => {
        const rows = [];
        for (let page = 0; page < maxPagesPerCategory; page++) {
            const url = `${SUBSTACK_BASE}/category/leaderboard/${cat.id}/${validRank}?page=${page}`;
            const res = await fetchJson(url, { timeoutMs: 15000, retries: 2, headers: BROWSER_HEADERS });
            const items = res.data?.items || [];
            if (!res.ok || items.length === 0) break;

            items.forEach((entry, idx) => {
                const pub = entry.publication || entry;
                const domain = pub.custom_domain || (pub.subdomain ? `${pub.subdomain}.substack.com` : null);
                rows.push({
                    recordType: 'publication',
                    category: cat.name || cat.slug,
                    categorySlug: cat.slug,
                    rankingType: validRank,
                    rank: entry.rank ?? (page * 25 + idx + 1),
                    publicationId: pub.id ? String(pub.id) : null,
                    name: pub.name || '',
                    subdomain: pub.subdomain || null,
                    customDomain: pub.custom_domain || null,
                    authorName: pub.author_name || pub.copyright || null,
                    description: pub.hero_text || pub.author_bio || null,
                    language: pub.language || null,
                    paymentsState: pub.payments_state || null,
                    rankingDetail: entry.rankingDetail || pub.rankingDetail || null,
                    freeSubscriberCount: pub.freeSubscriberCount ?? null,
                    logoUrl: pub.logo_url || null,
                    publicationUrl: domain ? `https://${domain}` : null,
                    scrapedAt: new Date().toISOString(),
                });
            });
            if (!res.data?.more) break;
        }
        return rows;
    });

    const seen = new Set();
    const out = [];
    for (const group of results) {
        for (const item of group) {
            const key = `${item.publicationId || item.subdomain}:${item.categorySlug}`;
            if (seen.has(key)) continue;
            if (searchLower) {
                const hay = `${item.name} ${item.authorName || ''} ${item.description || ''} ${item.subdomain || ''}`.toLowerCase();
                if (!hay.includes(searchLower)) continue;
            }
            seen.add(key);
            out.push(item);
            if (out.length >= maxItems) break;
        }
        if (out.length >= maxItems) break;
    }
    return out;
}

export async function fetchSubstackPosts({
    publications = DEFAULT_SUBSTACK_PUBLICATIONS,
    sort = 'new',
    search = '',
    maxPerPublication = 25,
    maxItems = 100,
} = {}) {
    const origins = (Array.isArray(publications) && publications.length > 0 ? publications : DEFAULT_SUBSTACK_PUBLICATIONS)
        .map(normalizePubOrigin)
        .filter(Boolean);
    const validSort = sort === 'top' ? 'top' : 'new';
    const searchLower = String(search || '').toLowerCase().trim();

    const results = await mapWithConcurrency(origins, 4, async (origin) => {
        const rows = [];
        let cursor = '';
        const pageSize = Math.min(25, maxPerPublication);
        for (let page = 0; page < 10 && rows.length < maxPerPublication; page++) {
            const params = new URLSearchParams({ sort: validSort, limit: String(pageSize) });
            if (cursor) params.set('cursor', cursor);
            const url = `${origin}/api/v1/archive?${params.toString()}`;
            const res = await fetchJson(url, { timeoutMs: 15000, retries: 2, headers: BROWSER_HEADERS });
            if (!res.ok || !res.data) break;
            const posts = Array.isArray(res.data) ? res.data : (Array.isArray(res.data.posts) ? res.data.posts : []);
            if (posts.length === 0) break;

            for (const p of posts) {
                const bylines = Array.isArray(p.publishedBylines) ? p.publishedBylines.map((b) => b.name).filter(Boolean) : [];
                rows.push({
                    recordType: 'post',
                    publicationOrigin: origin,
                    publicationId: p.publication_id ? String(p.publication_id) : null,
                    postId: p.id ? String(p.id) : null,
                    title: p.title || '',
                    subtitle: p.subtitle || p.description || null,
                    slug: p.slug || null,
                    authorName: bylines.join(', ') || null,
                    type: p.type || 'newsletter',
                    audience: p.audience || null,
                    postDate: p.post_date || null,
                    reactionCount: Number(p.reaction_count) || 0,
                    commentCount: Number(p.comment_count) || 0,
                    restacks: Number(p.restacks) || 0,
                    wordcount: Number(p.wordcount) || 0,
                    language: p.language || null,
                    coverImage: p.cover_image || null,
                    postUrl: p.canonical_url || `${origin}/p/${p.slug}`,
                    scrapedAt: new Date().toISOString(),
                });
                if (rows.length >= maxPerPublication) break;
            }
            cursor = res.data?.nextCursor || '';
            if (!cursor) break;
        }
        return rows;
    });

    const out = [];
    const seen = new Set();
    for (const group of results) {
        for (const p of group) {
            const key = p.postId || p.postUrl;
            if (!key || seen.has(key)) continue;
            if (searchLower) {
                const hay = `${p.title} ${p.subtitle || ''} ${p.authorName || ''}`.toLowerCase();
                if (!hay.includes(searchLower)) continue;
            }
            seen.add(key);
            out.push(p);
            if (out.length >= maxItems) break;
        }
        if (out.length >= maxItems) break;
    }
    return out;
}
