import { fetchText, mapWithConcurrency } from './http.mjs';

const PRIVATE_HOST_RE = /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0|\[?::1\]?|172\.(1[6-9]|2\d|3[0-1])\.)/i;

export function isSafePublicUrl(raw) {
    try {
        const u = new URL(raw);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
        if (!u.hostname || PRIVATE_HOST_RE.test(u.hostname)) return false;
        if (!u.hostname.includes('.')) return false;
        return true;
    } catch {
        return false;
    }
}

export function normalizeUrlInput(item) {
    const raw = typeof item === 'string' ? item : item?.url;
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function decodeEntities(s) {
    return s
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&nbsp;/g, ' ')
        .replace(/&mdash;/g, '—')
        .replace(/&ndash;/g, '–')
        .replace(/&hellip;/g, '...')
        .replace(/&#(\d+);/g, (_, n) => {
            const code = Number(n);
            return code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : '';
        })
        .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
            const code = parseInt(h, 16);
            return code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : '';
        });
}

function resolveHref(href, baseUrl) {
    if (!href) return '';
    const clean = decodeEntities(href.trim());
    if (!clean || /^(javascript:|mailto:|tel:|#)/i.test(clean)) return '';
    try {
        return new URL(clean, baseUrl).href;
    } catch {
        return '';
    }
}

function extractMeta(html, baseUrl) {
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? decodeEntities(titleMatch[1].replace(/\s+/g, ' ').trim()) : '';

    const getMeta = (attr, val) => {
        const re1 = new RegExp(`<meta[^>]+${attr}=["']${val}["'][^>]+content=["']([^"']*)["']`, 'i');
        const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+${attr}=["']${val}["']`, 'i');
        const m = html.match(re1) || html.match(re2);
        return m ? decodeEntities(m[1].trim()) : '';
    };

    const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
    const langMatch = html.match(/<html[^>]+lang=["']([^"']+)["']/i);

    return {
        title: title || getMeta('property', 'og:title'),
        metaDescription: getMeta('name', 'description') || getMeta('property', 'og:description'),
        author: getMeta('name', 'author') || getMeta('property', 'article:author') || null,
        publishedAt: getMeta('property', 'article:published_time') || getMeta('name', 'pubdate') || null,
        canonicalUrl: canonicalMatch ? resolveHref(canonicalMatch[1], baseUrl) || baseUrl : baseUrl,
        lang: langMatch ? langMatch[1].trim() : null,
    };
}

function htmlToMarkdown(html, baseUrl) {
    // Prefer <main> or <article> when substantial
    let body = html;
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (bodyMatch) body = bodyMatch[1];
    const mainMatch = body.match(/<(?:main|article)[^>]*>([\s\S]*?)<\/(?:main|article)>/i);
    if (mainMatch && mainMatch[1].length > 350) body = mainMatch[1];

    // Strip non-content boilerplate blocks
    let s = body
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<(script|style|noscript|svg|canvas|iframe|nav|footer|aside|template|form)[^>]*>[\s\S]*?<\/\1>/gi, '\n');

    // Collect structured headings before converting
    const headings = [];
    s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, inner) => {
        const text = decodeEntities(inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        if (!text) return '\n';
        headings.push({ level: Number(lvl), text });
        return `\n\n${'#'.repeat(Number(lvl))} ${text}\n\n`;
    });

    // Code blocks
    s = s.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_, inner) => {
        const code = decodeEntities(inner.replace(/<[^>]+>/g, '').trim());
        return code ? `\n\n\`\`\`\n${code}\n\`\`\`\n\n` : '\n';
    });
    s = s.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_, inner) => {
        const code = decodeEntities(inner.replace(/<[^>]+>/g, '').trim());
        return code ? `\`${code}\`` : '';
    });

    // Blockquotes
    s = s.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner) => {
        const q = decodeEntities(inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        return q ? `\n\n> ${q}\n\n` : '\n';
    });

    // Anchor links
    const linksSet = new Set();
    s = s.replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
        const text = decodeEntities(inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        const abs = resolveHref(href, baseUrl);
        if (abs) linksSet.add(abs);
        if (!text) return '';
        return abs ? `[${text}](${abs})` : text;
    });

    // Lists & formatting
    s = s
        .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => `**${t.replace(/<[^>]+>/g, '').trim()}**`)
        .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => `*${t.replace(/<[^>]+>/g, '').trim()}*`)
        .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `\n- ${inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`)
        .replace(/<hr[^>]*\/?>/gi, '\n\n---\n\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|section|tr|table|ul|ol|header)>/gi, '\n\n')
        .replace(/<t[dh][^>]*>/gi, ' | ')
        .replace(/<[^>]+>/g, ' ');

    const markdown = decodeEntities(s)
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n[ \t]+/g, '\n')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

    return { markdown, headings: headings.slice(0, 50), links: [...linksSet] };
}

export async function fetchWebToMarkdown({
    urls = ['https://docs.anthropic.com/en/docs/welcome', 'https://modelcontextprotocol.io/introduction'],
    crawlSubpages = false,
    maxSubpagesPerUrl = 3,
    maxCharsPerPage = 25000,
    includeLinks = false,
    maxItems = 25,
    concurrency = 4,
} = {}) {
    const startUrls = [...new Set((urls || []).map(normalizeUrlInput).filter(isSafePublicUrl))];
    const scrapedAt = new Date().toISOString();
    const visited = new Set();
    const results = [];

    async function processPage(url, depth = 0) {
        if (visited.has(url) || results.length >= maxItems) return [];
        visited.add(url);

        const res = await fetchText(url, { timeoutMs: 15000, retries: 1 });
        if (!res.ok || !res.text) {
            return [];
        }
        const ct = (res.contentType || '').toLowerCase();
        if (ct && !ct.includes('text/') && !ct.includes('html') && !ct.includes('xml') && !ct.includes('json')) {
            return [];
        }

        const finalUrl = res.finalUrl || url;
        const meta = extractMeta(res.text, finalUrl);
        const { markdown: rawMd, headings, links } = htmlToMarkdown(res.text, finalUrl);
        const truncated = maxCharsPerPage > 0 && rawMd.length > maxCharsPerPage;
        const markdown = truncated ? `${rawMd.slice(0, maxCharsPerPage)}\n\n...[truncated]` : rawMd;
        const wordCount = markdown ? markdown.split(/\s+/).filter(Boolean).length : 0;

        results.push({
            url: finalUrl,
            requestedUrl: url,
            domain: new URL(finalUrl).hostname,
            httpStatus: res.status,
            title: meta.title || new URL(finalUrl).hostname,
            metaDescription: meta.metaDescription || null,
            author: meta.author,
            publishedAt: meta.publishedAt,
            canonicalUrl: meta.canonicalUrl,
            lang: meta.lang,
            wordCount,
            charCount: markdown.length,
            estimatedTokens: Math.ceil(markdown.length / 4),
            truncated,
            headingsCount: headings.length,
            headings: headings.slice(0, 20),
            markdown,
            ...(includeLinks ? { links: links.slice(0, 100) } : {}),
            depth,
            scrapedAt,
        });

        if (crawlSubpages && depth === 0 && maxSubpagesPerUrl > 0) {
            const origin = new URL(finalUrl).origin;
            return links
                .filter((l) => l.startsWith(origin) && !visited.has(l) && isSafePublicUrl(l) && !/\.(pdf|png|jpe?g|gif|svg|webp|zip|mp4|css|js)$/i.test(l))
                .slice(0, maxSubpagesPerUrl);
        }
        return [];
    }

    const subpagesNested = await mapWithConcurrency(startUrls, concurrency, (u) => processPage(u, 0));
    if (crawlSubpages && results.length < maxItems) {
        const subpages = [...new Set(subpagesNested.flat())].slice(0, Math.max(0, maxItems - results.length));
        await mapWithConcurrency(subpages, concurrency, (u) => processPage(u, 1));
    }

    return results.slice(0, maxItems);
}
