import { fetchText, mapWithConcurrency, stripHtml } from './http.mjs';

const VALID_TOPICS = new Set([
    'TOP', 'WORLD', 'NATION', 'BUSINESS', 'TECHNOLOGY', 'ENTERTAINMENT', 'SPORTS', 'SCIENCE', 'HEALTH',
]);

function decodeXml(s) {
    if (!s) return '';
    return s
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .trim();
}

function getTag(block, tag) {
    const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
    return m ? decodeXml(m[1]) : '';
}

function parseRssItems(xml, { queryOrTopic, language, country, scrapedAt }) {
    const items = [];
    const re = /<item>([\s\S]*?)<\/item>/gi;
    let m;
    while ((m = re.exec(xml)) !== null) {
        const block = m[1];
        const rawTitle = getTag(block, 'title');
        const link = getTag(block, 'link');
        const guid = getTag(block, 'guid');
        const pubDateRaw = getTag(block, 'pubDate');
        const descRaw = getTag(block, 'description');

        const srcMatch = block.match(/<source(?:\s+url=["']([^"']+)["'])?[^>]*>([\s\S]*?)<\/source>/i);
        const sourceUrl = srcMatch?.[1] ? decodeXml(srcMatch[1]) : null;
        let sourceName = srcMatch?.[2] ? decodeXml(srcMatch[2]) : '';

        // Strip trailing " - Source Name" from Google News title
        let title = rawTitle;
        if (sourceName && title.endsWith(` - ${sourceName}`)) {
            title = title.slice(0, -(sourceName.length + 3)).trim();
        } else {
            const dashIdx = title.lastIndexOf(' - ');
            if (dashIdx > 10 && !sourceName) {
                sourceName = title.slice(dashIdx + 3).trim();
                title = title.slice(0, dashIdx).trim();
            }
        }

        let publishedAt = null;
        if (pubDateRaw) {
            const d = new Date(pubDateRaw);
            if (!Number.isNaN(d.getTime())) publishedAt = d.toISOString();
        }

        const summary = stripHtml(descRaw).replace(/\s+/g, ' ').trim();

        items.push({
            id: guid || link,
            title,
            sourceName: sourceName || null,
            sourceUrl,
            articleUrl: link,
            publishedAt,
            summary: summary || null,
            queryOrTopic,
            language,
            country,
            scrapedAt,
        });
    }
    return items;
}

export async function fetchGoogleNews({
    mode = 'search',
    queries = ['artificial intelligence', 'semiconductors'],
    topic = 'TECHNOLOGY',
    when = '7d',
    language = 'en',
    country = 'US',
    excludeKeywords = [],
    maxItems = 50,
} = {}) {
    const lang = String(language || 'en').trim().toLowerCase();
    const gl = String(country || 'US').trim().toUpperCase();
    const hl = `${lang}-${gl}`;
    const ceid = `${gl}:${lang}`;
    const scrapedAt = new Date().toISOString();
    const excludes = (excludeKeywords || []).map((k) => String(k).toLowerCase().trim()).filter(Boolean);

    const targets = [];
    if (mode === 'topic') {
        const up = String(topic || 'TOP').trim().toUpperCase();
        const safeTopic = VALID_TOPICS.has(up) ? up : 'TOP';
        const url = safeTopic === 'TOP'
            ? `https://news.google.com/rss?hl=${encodeURIComponent(hl)}&gl=${encodeURIComponent(gl)}&ceid=${encodeURIComponent(ceid)}`
            : `https://news.google.com/rss/headlines/section/topic/${safeTopic}?hl=${encodeURIComponent(hl)}&gl=${encodeURIComponent(gl)}&ceid=${encodeURIComponent(ceid)}`;
        targets.push({ label: `topic:${safeTopic}`, url });
    } else {
        const list = (queries || []).map((q) => String(q || '').trim()).filter(Boolean);
        const safeList = list.length ? list : ['artificial intelligence'];
        const whenSuffix = when && /^(1h|1d|7d|30d)$/i.test(String(when).trim()) ? ` when:${String(when).trim().toLowerCase()}` : '';
        for (const q of safeList) {
            const fullQ = `${q}${whenSuffix}`;
            const url = `https://news.google.com/rss/search?q=${encodeURIComponent(fullQ)}&hl=${encodeURIComponent(hl)}&gl=${encodeURIComponent(gl)}&ceid=${encodeURIComponent(ceid)}`;
            targets.push({ label: q, url });
        }
    }

    const nested = await mapWithConcurrency(targets, 4, async (t) => {
        const res = await fetchText(t.url, { timeoutMs: 15000, retries: 2 });
        if (!res.ok || !res.text) return [];
        return parseRssItems(res.text, { queryOrTopic: t.label, language: lang, country: gl, scrapedAt });
    });

    const seen = new Set();
    const out = [];
    for (const item of nested.flat()) {
        if (!item.title || seen.has(item.articleUrl)) continue;
        if (excludes.length) {
            const hay = `${item.title} ${item.summary || ''}`.toLowerCase();
            if (excludes.some((ex) => hay.includes(ex))) continue;
        }
        seen.add(item.articleUrl);
        out.push(item);
        if (out.length >= maxItems) break;
    }

    out.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
    return out;
}
