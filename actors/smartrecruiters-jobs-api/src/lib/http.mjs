const DEFAULT_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (compatible; ApifyDataBot/1.0)',
    Accept: 'application/json, text/plain, */*',
};

export async function fetchJson(url, { timeoutMs = 15000, retries = 2, headers = {} } = {}) {
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const res = await fetch(url, {
                headers: { ...DEFAULT_HEADERS, ...headers },
                signal: AbortSignal.timeout(timeoutMs),
            });
            if (res.status === 404) return { ok: false, status: 404, data: null };
            if (res.status === 429 || res.status >= 500) {
                const waitMs = Math.min(4000, 600 * (attempt + 1));
                await new Promise((r) => setTimeout(r, waitMs));
                lastError = new Error(`HTTP ${res.status} for ${url}`);
                continue;
            }
            if (!res.ok) return { ok: false, status: res.status, data: null };
            const data = await res.json();
            return { ok: true, status: res.status, data };
        } catch (err) {
            lastError = err;
            if (attempt < retries) {
                await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
            }
        }
    }
    return { ok: false, status: 0, data: null, error: lastError?.message || 'request_failed' };
}

export async function fetchText(url, { timeoutMs = 15000, retries = 2, headers = {} } = {}) {
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const res = await fetch(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    ...headers,
                },
                signal: AbortSignal.timeout(timeoutMs),
            });
            if (res.status === 404) return { ok: false, status: 404, text: '' };
            if (res.status === 429 || res.status >= 500) {
                const waitMs = Math.min(4000, 600 * (attempt + 1));
                await new Promise((r) => setTimeout(r, waitMs));
                lastError = new Error(`HTTP ${res.status} for ${url}`);
                continue;
            }
            if (!res.ok) return { ok: false, status: res.status, text: '', finalUrl: res.url || url, contentType: res.headers.get('content-type') || '' };
            const text = await res.text();
            return { ok: true, status: res.status, text, finalUrl: res.url || url, contentType: res.headers.get('content-type') || '' };
        } catch (err) {
            lastError = err;
            if (attempt < retries) {
                await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
            }
        }
    }
    return { ok: false, status: 0, text: '', error: lastError?.message || 'request_failed' };
}

export async function mapWithConcurrency(items, concurrency, fn) {
    const results = new Array(items.length);
    let idx = 0;
    const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
        while (idx < items.length) {
            const cur = idx++;
            results[cur] = await fn(items[cur], cur);
        }
    });
    await Promise.all(workers);
    return results;
}

const HTML_ENTITIES = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&nbsp;': ' ',
};

export function stripHtml(raw) {
    if (!raw || typeof raw !== 'string') return '';
    // Greenhouse double-encodes HTML entities in `content`
    let s = raw.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => HTML_ENTITIES[m] || m);
    s = s.replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<\/(p|div|li|h[1-6]|br|tr)>/gi, '\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => HTML_ENTITIES[m] || m)
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    return s;
}

export function normalizeSlug(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    // Accept full board URLs or plain slugs
    try {
        if (/^https?:\/\//i.test(trimmed)) {
            const u = new URL(trimmed);
            const host = u.hostname.toLowerCase();
            const parts = u.pathname.split('/').filter(Boolean);
            if (host.includes('greenhouse.io')) {
                const i = parts.indexOf('boards');
                return i >= 0 && parts[i + 1] ? parts[i + 1] : parts[0] || '';
            }
            if (host.includes('ashbyhq.com')) return parts[0] || '';
            if (host.includes('lever.co')) return parts[0] || '';
            if (host.includes('smartrecruiters.com')) {
                const i = parts.indexOf('companies');
                return i >= 0 && parts[i + 1] ? parts[i + 1] : parts[0] || '';
            }
            if (host.includes('workable.com')) {
                const ci = parts.indexOf('company');
                if (ci >= 0 && parts[ci + 1]) return parts[ci + 1];
                const ai = parts.indexOf('accounts');
                if (ai >= 0 && parts[ai + 1]) return parts[ai + 1];
                return parts[0] || '';
            }
            if (host.endsWith('.recruitee.com')) {
                return host.replace(/\.recruitee\.com$/, '');
            }
            return parts[0] || '';
        }
    } catch {
        // treat as plain slug
    }
    return trimmed.replace(/^\/+|\/+$/g, '');
}
