import { fetchText, mapWithConcurrency } from './http.mjs';
import { isSafePublicUrl, normalizeUrlInput } from './web-markdown-adapter.mjs';

const JUNK_EMAIL_RE = /\.(png|jpe?g|gif|svg|webp|ico|css|js|woff2?|ttf|map|mp4|pdf)$|^(example|test|user|name|your|email|noreply|no-reply)@|@(example\.com|domain\.com|email\.com|sentry\.io|wixpress\.com|w3\.org|schema\.org|googleapis\.com)/i;
const EMAIL_RE = /\b[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{1,253}\.[a-zA-Z]{2,15}\b/g;
const OBFUSCATED_EMAIL_RE = /\b([a-zA-Z0-9._%+-]{1,64})\s*(?:\[at\]|\(at\)|\sat\s)\s*([a-zA-Z0-9.-]{1,120})\s*(?:\[dot\]|\(dot\)|\sdot\s)\s*([a-zA-Z]{2,12})\b/gi;
const TEL_HREF_RE = /href=["']tel:([^"']+)["']/gi;
const PHONE_TEXT_RE = /(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]\d{3,4}\b/g;

const SOCIAL_PATTERNS = [
    ['linkedin', /https?:\/\/(?:[a-z]{2,3}\.)?linkedin\.com\/(?:company|in|school)\/[A-Za-z0-9._%-]+/gi],
    ['twitter', /https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\/(?!intent|share|home|search|hashtag)[A-Za-z0-9_]{2,30}/gi],
    ['github', /https?:\/\/(?:www\.)?github\.com\/(?!features|pricing|about|enterprise|login|signup)[A-Za-z0-9_.-]+/gi],
    ['youtube', /https?:\/\/(?:www\.)?youtube\.com\/(?:@[A-Za-z0-9._-]+|channel\/[A-Za-z0-9_-]+|c\/[A-Za-z0-9_-]+)/gi],
    ['instagram', /https?:\/\/(?:www\.)?instagram\.com\/(?!p\/|reel\/|explore)[A-Za-z0-9._]{2,30}/gi],
    ['facebook', /https?:\/\/(?:www\.)?facebook\.com\/(?!sharer|share|dialog|tr)[A-Za-z0-9._-]{2,50}/gi],
    ['tiktok', /https?:\/\/(?:www\.)?tiktok\.com\/@[A-Za-z0-9._]{2,30}/gi],
    ['discord', /https?:\/\/(?:discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]+/gi],
];

const TECH_SIGNALS = [
    ['Shopify', /cdn\.shopify\.com|Shopify\.theme/i],
    ['WordPress', /wp-content\/|wp-includes\//i],
    ['Next.js', /__NEXT_DATA__|_next\/static/i],
    ['Webflow', /webflow\.com|data-wf-site/i],
    ['Stripe', /js\.stripe\.com/i],
    ['HubSpot', /js\.hs-scripts\.com|hsforms\.net/i],
    ['Intercom', /widget\.intercom\.io/i],
    ['Google Analytics', /googletagmanager\.com|gtag\(/i],
    ['Cloudflare', /cloudflareinsights\.com|cf-beacon/i],
];

function cleanEmail(e) {
    return e.toLowerCase().trim().replace(/^[.,;:]+|[.,;:]+$/g, '');
}

function cleanPhone(raw) {
    const cleaned = raw.replace(/[^\d+()\s.-]/g, '').trim();
    const digits = cleaned.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 15) return null;
    // Reject obvious dates like 2026-12-15 or 1999-2026
    if (/^(19|20)\d{2}[.-](0\d|1[0-2])[.-]\d{2}$/.test(cleaned)) return null;
    if (/^0{6,}|^1{6,}|^123456/.test(digits)) return null;
    return cleaned;
}

function discoverContactLinks(html, baseUrl) {
    const origin = new URL(baseUrl).origin;
    const found = new Set();
    const re = /href=["']([^"']+)["']/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
        const href = m[1].trim();
        if (!href || /^(#|mailto:|tel:|javascript:)/i.test(href)) continue;
        try {
            const abs = new URL(href, baseUrl);
            if (abs.origin !== origin) continue;
            if (/\/(contact|contact-us|about|about-us|team|support|press|legal|impressum|company)(\/|$)/i.test(abs.pathname)) {
                abs.hash = '';
                found.add(abs.href);
            }
        } catch {}
    }
    return [...found];
}

function extractFromHtml(html, state) {
    // Mailto links first (highest precision)
    const mailtoRe = /mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,15})/gi;
    let m;
    while ((m = mailtoRe.exec(html)) !== null) {
        const e = cleanEmail(m[1]);
        if (!JUNK_EMAIL_RE.test(e)) state.emails.add(e);
    }

    // Plain emails in visible text (strip scripts/styles first)
    const visible = html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ');

    for (const raw of visible.match(EMAIL_RE) || []) {
        const e = cleanEmail(raw);
        if (!JUNK_EMAIL_RE.test(e)) state.emails.add(e);
    }
    while ((m = OBFUSCATED_EMAIL_RE.exec(visible)) !== null) {
        const e = cleanEmail(`${m[1]}@${m[2]}.${m[3]}`);
        if (!JUNK_EMAIL_RE.test(e)) state.emails.add(e);
    }

    // Phones: tel: hrefs (trusted) + strict text patterns
    while ((m = TEL_HREF_RE.exec(html)) !== null) {
        const p = cleanPhone(decodeURIComponent(m[1]));
        if (p) state.phones.add(p);
    }
    for (const raw of visible.match(PHONE_TEXT_RE) || []) {
        if (state.phones.size >= 8) break;
        const p = cleanPhone(raw);
        if (p && (raw.includes('+') || raw.includes('('))) state.phones.add(p);
    }

    // Social profiles
    for (const [platform, re] of SOCIAL_PATTERNS) {
        re.lastIndex = 0;
        const hits = html.match(re) || [];
        for (const h of hits) {
            const norm = h.replace(/\/+$/, '');
            if (!state.socials[platform]) state.socials[platform] = norm;
        }
    }

    // Tech hints
    for (const [tech, re] of TECH_SIGNALS) {
        if (re.test(html)) state.tech.add(tech);
    }
}

export async function extractWebsiteContacts({
    urls = ['https://www.anthropic.com', 'https://www.ycombinator.com/contact', 'https://linear.app'],
    maxPagesPerDomain = 4,
    includeTechStack = true,
    concurrency = 4,
} = {}) {
    const startUrls = [...new Set((urls || []).map(normalizeUrlInput).filter(isSafePublicUrl))];
    const scrapedAt = new Date().toISOString();

    const rows = await mapWithConcurrency(startUrls, concurrency, async (startUrl) => {
        const origin = new URL(startUrl).origin;
        const domain = new URL(startUrl).hostname.replace(/^www\./, '');
        const state = {
            emails: new Set(),
            phones: new Set(),
            socials: {},
            tech: new Set(),
            pagesScanned: [],
            title: '',
            metaDescription: '',
        };

        const home = await fetchText(startUrl, { timeoutMs: 12000, retries: 1 });
        if (home.ok && home.text) {
            state.pagesScanned.push(home.finalUrl || startUrl);
            const tMatch = home.text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
            if (tMatch) state.title = tMatch[1].replace(/\s+/g, ' ').trim();
            const dMatch = home.text.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
            if (dMatch) state.metaDescription = dMatch[1].trim();
            extractFromHtml(home.text, state);

            const extraLimit = Math.max(0, maxPagesPerDomain - 1);
            if (extraLimit > 0) {
                const discovered = discoverContactLinks(home.text, home.finalUrl || startUrl);
                const fallbackPaths = [`${origin}/contact`, `${origin}/about`];
                const candidates = [...new Set([...discovered, ...fallbackPaths])]
                    .filter((u) => u !== startUrl && u !== (home.finalUrl || ''))
                    .slice(0, extraLimit);

                await mapWithConcurrency(candidates, 3, async (subUrl) => {
                    const sub = await fetchText(subUrl, { timeoutMs: 10000, retries: 0 });
                    if (sub.ok && sub.text) {
                        state.pagesScanned.push(sub.finalUrl || subUrl);
                        extractFromHtml(sub.text, state);
                    }
                });
            }
        }

        // Prioritize emails matching the target domain
        const emails = [...state.emails].sort((a, b) => {
            const aMatch = a.endsWith(`@${domain}`) ? 0 : 1;
            const bMatch = b.endsWith(`@${domain}`) ? 0 : 1;
            return aMatch - bMatch || a.localeCompare(b);
        });

        const phones = [...state.phones];
        return {
            domain,
            url: startUrl,
            companyTitle: state.title || domain,
            metaDescription: state.metaDescription || null,
            primaryEmail: emails[0] || null,
            emails,
            emailCount: emails.length,
            phones,
            phoneCount: phones.length,
            linkedin: state.socials.linkedin || null,
            twitter: state.socials.twitter || null,
            github: state.socials.github || null,
            youtube: state.socials.youtube || null,
            instagram: state.socials.instagram || null,
            facebook: state.socials.facebook || null,
            tiktok: state.socials.tiktok || null,
            discord: state.socials.discord || null,
            ...(includeTechStack ? { techHints: [...state.tech] } : {}),
            pagesScannedCount: state.pagesScanned.length,
            pagesScanned: state.pagesScanned,
            scrapedAt,
        };
    });

    return rows.filter(Boolean);
}
