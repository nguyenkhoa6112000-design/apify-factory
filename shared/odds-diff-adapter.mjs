import { fetchKalshiMarkets } from './kalshi-adapter.mjs';
import { fetchPolymarketMarkets } from './polymarket-adapter.mjs';
import { mapWithConcurrency } from './http.mjs';

// High-liquidity flagship Kalshi series that directly overlap with top Polymarket markets
export const FLAGSHIP_KALSHI_SERIES = [
    'KXFEDDECISION',
    'KXBTCMAXY',
    'KXBTCMINY',
    'KXETHMAXY',
    'KXSOLMAXY',
    'KXPRESPERSON',
    'KXPRESNOMD',
    'KXPRESNOMR',
    'KXNBA',
    'KXSB',
    'KXNHL',
    'KXMLB',
    'KXRECSSNBER',
    'KXEPL',
    'KXUCL',
    'KXF1',
    'KXSPEAKER',
];

const STOP_WORDS = new Set([
    'will', 'the', 'be', 'in', 'of', 'to', 'a', 'an', 'on', 'at', 'by', 'for', 'or', 'and',
    'is', 'are', 'was', 'were', 'has', 'have', 'had', 'this', 'that', 'before', 'after',
    'during', 'between', 'from', 'with', 'into', 'out', 'up', 'down', 'over', 'under',
    'than', 'next', 'any', 'what', 'who', 'which', 'how', 'win', 'winner', 'yes', 'no',
    'market', 'price', 'reach', 'hit', 'get', 'high', 'low', 'meeting', 'decision', 'interest',
    'rates', 'rate', 'their', 'there', 'end', 'year', 'month', 'day', 'become', 'us', 'usa',
]);

const MONTH_MAP = {
    january: 'jan', february: 'feb', march: 'mar', april: 'apr',
    june: 'jun', july: 'jul', august: 'aug', september: 'sep',
    october: 'oct', november: 'nov', december: 'dec',
};

const SYNONYMS = {
    btc: 'bitcoin',
    eth: 'ethereum',
    sol: 'solana',
    xrp: 'ripple',
    fomc: 'fed',
    federal: 'fed',
    reserve: 'fed',
    decrease: 'cut',
    cuts: 'cut',
    lower: 'cut',
    increase: 'hike',
    hikes: 'hike',
    raise: 'hike',
    raises: 'hike',
    maintain: 'hold',
    unchanged: 'hold',
    basketball: 'nba',
    football: 'nfl',
    superbowl: 'nfl',
    hockey: 'nhl',
    baseball: 'mlb',
    democrat: 'democratic',
    republican: 'gop',
};

function normalizeText(raw) {
    let s = String(raw || '').toLowerCase();
    s = s.replace(/pro\s+basketball/g, 'nba')
        .replace(/pro\s+football/g, 'nfl')
        .replace(/super\s+bowl/g, 'nfl')
        .replace(/no\s+change/g, 'hold')
        .replace(/leave\s+rates?\s+unchanged/g, 'hold')
        .replace(/s&p\s*500/g, 'sp500')
        .replace(/u\.s\.a?\.?/g, 'usa')
        .replace(/(\d+),(\d{3})/g, '$1$2')
        .replace(/\$(\d+)k\b/g, (_, n) => String(Number(n) * 1000))
        .replace(/\b(\d+)k\b/g, (_, n) => String(Number(n) * 1000))
        .replace(/>\s*25\s*bps?/g, '50bps')
        .replace(/50\+\s*bps?/g, '50bps')
        .replace(/25\s*bps?/g, '25bps');
    return s;
}

function tokenize(text) {
    const clean = normalizeText(text).replace(/[^a-z0-9]+/g, ' ').trim();
    const raw = clean ? clean.split(/\s+/) : [];
    const tokens = new Set();
    const numbers = new Set();
    let direction = null;

    for (let w of raw) {
        w = MONTH_MAP[w] || SYNONYMS[w] || w;
        if (w === 'cut' || w === 'hike' || w === 'hold') direction = w;
        if (/^\d{4,}$/.test(w) || /^\d+bps$/.test(w)) {
            numbers.add(w);
        }
        if (w.length < 2 || STOP_WORDS.has(w)) continue;
        tokens.add(w);
    }
    return { tokens, numbers, direction };
}

function scoreMatch(k, p) {
    const kText = `${k.eventTitle || ''} ${k.title || ''} ${k.yesSubTitle || ''}`;
    const pText = `${p.eventTitle || ''} ${p.question || ''}`;
    const kt = tokenize(kText);
    const pt = tokenize(pText);
    if (kt.tokens.size === 0 || pt.tokens.size === 0) return 0;

    // Prevent opposing Fed/macro directions from ever matching (e.g. Cut vs Hike)
    if (kt.direction && pt.direction && kt.direction !== pt.direction) return 0;

    // Prevent party nomination markets from cross-matching general election winner markets
    const kIsNom = /\b(nominee|nomination|primary)\b/.test(kText.toLowerCase());
    const pIsNom = /\b(nominee|nomination|primary)\b/.test(pText.toLowerCase());
    if (kIsNom !== pIsNom) return 0;

    let overlap = 0;
    for (const t of kt.tokens) {
        if (pt.tokens.has(t)) overlap++;
    }
    if (overlap < 2) return 0;

    // Require numeric thresholds / years / bps to align when both specify them
    if (kt.numbers.size > 0 && pt.numbers.size > 0) {
        let numHits = 0;
        for (const n of kt.numbers) {
            if (pt.numbers.has(n)) numHits++;
        }
        if (numHits === 0) return 0;
    }

    const union = kt.tokens.size + pt.tokens.size - overlap;
    const jaccard = overlap / union;
    const containment = overlap / Math.min(kt.tokens.size, pt.tokens.size);

    let bonus = 0;
    if (kt.direction && pt.direction && kt.direction === pt.direction) bonus += 0.1;
    if (kt.numbers.size > 0 && pt.numbers.size > 0) bonus += 0.1;

    if (k.closeTime && p.endDate) {
        const kd = Date.parse(k.closeTime);
        const pd = Date.parse(p.endDate);
        if (!Number.isNaN(kd) && !Number.isNaN(pd)) {
            const diffDays = Math.abs(kd - pd) / 86400000;
            if (diffDays <= 14) bonus += 0.08;
            else if (diffDays > 180) bonus -= 0.15;
        }
    }

    return Number(Math.max(0, Math.min(1, 0.52 * jaccard + 0.48 * containment + bonus)).toFixed(4));
}

function buildDiffRow(k, p, matchScore) {
    const kProb = k.impliedProbabilityPct;
    const pProb = p.impliedProbabilityPct;
    const signedDiffPct = kProb !== null && pProb !== null ? Number((kProb - pProb).toFixed(2)) : null;
    const absDiffPct = signedDiffPct !== null ? Number(Math.abs(signedDiffPct).toFixed(2)) : null;

    const kYesAsk = k.yesAsk ?? (kProb !== null ? kProb / 100 : null);
    const kNoAsk = k.noAsk ?? (kProb !== null ? (100 - kProb) / 100 : null);
    const pYesAsk = p.bestAsk ?? p.yesPrice;
    const pNoAsk = p.noPrice !== null ? p.noPrice : (pYesAsk !== null ? 1 - pYesAsk : null);

    let grossArbEdgePct = null;
    let recommendedStrategy = 'monitor_spread';
    if (kYesAsk !== null && pNoAsk !== null && pYesAsk !== null && kNoAsk !== null) {
        const leg1 = Number(((1 - (kYesAsk + pNoAsk)) * 100).toFixed(2));
        const leg2 = Number(((1 - (pYesAsk + kNoAsk)) * 100).toFixed(2));
        if (leg1 >= leg2) {
            grossArbEdgePct = leg1;
            recommendedStrategy = leg1 > 0 ? 'buy_yes_kalshi_buy_no_polymarket' : 'kalshi_cheaper_yes';
        } else {
            grossArbEdgePct = leg2;
            recommendedStrategy = leg2 > 0 ? 'buy_yes_polymarket_buy_no_kalshi' : 'polymarket_cheaper_yes';
        }
    }

    return {
        recordType: 'matched_pair',
        matchScore,
        category: k.category || p.category || null,
        kalshiTicker: k.ticker,
        kalshiTitle: `${k.eventTitle ? `${k.eventTitle} — ` : ''}${k.yesSubTitle || k.title}`,
        kalshiProbPct: kProb,
        kalshiVolume24h: k.volume24h || 0,
        kalshiUrl: k.marketUrl,
        polymarketId: p.marketId,
        polymarketQuestion: p.question,
        polymarketProbPct: pProb,
        polymarketVolume24h: p.volume24h || 0,
        polymarketLiquidity: p.liquidity || 0,
        polymarketUrl: p.marketUrl,
        signedDiffPct,
        absDiffPct,
        grossArbEdgePct,
        recommendedStrategy,
        combinedVolume24h: Number(((k.volume24h || 0) + (p.volume24h || 0)).toFixed(2)),
        scrapedAt: new Date().toISOString(),
    };
}

async function fetchFlagshipKalshi({ search = '', maxMarkets = 500 } = {}) {
    const groups = await mapWithConcurrency(FLAGSHIP_KALSHI_SERIES, 6, async (seriesTicker) => {
        return fetchKalshiMarkets({
            status: 'open',
            seriesTicker,
            search,
            excludeMultivariate: true,
            maxItems: 80,
            maxPages: 1,
        });
    });

    const seen = new Set();
    const out = [];
    for (const list of groups) {
        for (const m of list) {
            if (!m.ticker || seen.has(m.ticker)) continue;
            seen.add(m.ticker);
            out.push(m);
        }
    }

    if (out.length < maxMarkets) {
        const broad = await fetchKalshiMarkets({
            status: 'open',
            search,
            excludeMultivariate: true,
            maxItems: maxMarkets - out.length,
            maxPages: 3,
        });
        for (const m of broad) {
            if (!m.ticker || seen.has(m.ticker)) continue;
            seen.add(m.ticker);
            out.push(m);
            if (out.length >= maxMarkets) break;
        }
    }
    return out.slice(0, maxMarkets);
}

export async function fetchOddsDiff({
    mode = 'matched',
    search = '',
    minMatchScore = 0.45,
    minAbsDiffPct = 0,
    maxMarketsPerVenue = 500,
    maxItems = 100,
} = {}) {
    const [kalshiMarkets, polyMarkets] = await Promise.all([
        fetchFlagshipKalshi({ search, maxMarkets: maxMarketsPerVenue }),
        fetchPolymarketMarkets({ activeOnly: true, orderBy: 'volume24hr', search, maxItems: maxMarketsPerVenue, maxPages: 6 }),
    ]);

    if (mode === 'unified') {
        const unified = [
            ...kalshiMarkets.map((k) => ({
                recordType: 'unified_market',
                platform: 'kalshi',
                id: k.ticker,
                category: k.category,
                title: k.title || k.eventTitle,
                impliedProbabilityPct: k.impliedProbabilityPct,
                bestBid: k.yesBid,
                bestAsk: k.yesAsk,
                spread: k.spread,
                volume24h: k.volume24h || 0,
                totalVolume: k.volume || 0,
                endDate: k.closeTime,
                url: k.marketUrl,
                scrapedAt: k.scrapedAt,
            })),
            ...polyMarkets.map((p) => ({
                recordType: 'unified_market',
                platform: 'polymarket',
                id: p.marketId,
                category: p.category,
                title: p.question,
                impliedProbabilityPct: p.impliedProbabilityPct,
                bestBid: p.bestBid,
                bestAsk: p.bestAsk,
                spread: p.spread,
                volume24h: p.volume24h || 0,
                totalVolume: p.volume || 0,
                endDate: p.endDate,
                url: p.marketUrl,
                scrapedAt: p.scrapedAt,
            })),
        ];
        unified.sort((a, b) => (b.volume24h || 0) - (a.volume24h || 0));
        return {
            items: unified.slice(0, maxItems),
            stats: { kalshiScanned: kalshiMarkets.length, polymarketScanned: polyMarkets.length, matchedPairs: 0 },
        };
    }

    const candidates = [];
    for (const k of kalshiMarkets) {
        if (k.impliedProbabilityPct === null) continue;
        for (const p of polyMarkets) {
            if (p.impliedProbabilityPct === null) continue;
            const sc = scoreMatch(k, p);
            if (sc >= minMatchScore) {
                candidates.push({ k, p, sc });
            }
        }
    }

    // Greedy 1-to-1 best-score assignment so high-confidence exact pairs win first
    candidates.sort((a, b) => b.sc - a.sc);
    const usedK = new Set();
    const usedP = new Set();
    const pairs = [];

    for (const { k, p, sc } of candidates) {
        if (usedK.has(k.ticker) || usedP.has(p.marketId)) continue;
        const row = buildDiffRow(k, p, sc);
        if (row.absDiffPct !== null && row.absDiffPct >= minAbsDiffPct) {
            usedK.add(k.ticker);
            usedP.add(p.marketId);
            pairs.push(row);
        }
    }

    pairs.sort((a, b) => (b.matchScore - a.matchScore) || (b.absDiffPct - a.absDiffPct));

    return {
        items: pairs.slice(0, maxItems),
        stats: {
            kalshiScanned: kalshiMarkets.length,
            polymarketScanned: polyMarkets.length,
            matchedPairs: pairs.length,
        },
    };
}
