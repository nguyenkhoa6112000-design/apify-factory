import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const CASES = [
    // Batch #1
    {
        actor: 'greenhouse-jobs-api',
        input: { companies: ['stripe', 'anthropic'], keywords: ['engineer'], maxItems: 10, includeDescription: true },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title', 'location', 'jobUrl', 'scrapedAt'],
    },
    {
        actor: 'ashby-jobs-api',
        input: { companies: ['openai', 'linear'], keywords: ['engineer'], maxItems: 10, includeDescription: true },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title', 'workplaceType', 'jobUrl', 'scrapedAt'],
    },
    {
        actor: 'lever-jobs-api',
        input: { companies: ['palantir', 'veeva'], maxItems: 10, includeDescription: true },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title', 'location', 'jobUrl', 'scrapedAt'],
    },
    {
        actor: 'smartrecruiters-jobs-api',
        input: { companies: ['Wise', 'Canva'], maxItems: 10 },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title', 'location', 'jobUrl', 'scrapedAt'],
    },
    {
        actor: 'multi-ats-jobs-aggregator',
        label: 'multi-ats-workday-fortune500',
        input: {
            companyPreset: 'custom',
            workdayCompanies: [
                'https://capitalone.wd12.myworkdayjobs.com/Capital_One',
                'https://salesforce.wd12.myworkdayjobs.com/External_Career_Site',
                'https://intel.wd1.myworkdayjobs.com/External',
            ],
            maxItems: 15,
        },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title', 'jobUrl', 'scrapedAt'],
    },
    {
        actor: 'multi-ats-jobs-aggregator',
        label: 'multi-ats-6-platforms',
        input: {
            companyPreset: 'custom',
            sources: ['greenhouse', 'ashby', 'lever', 'smartrecruiters', 'workable', 'recruitee'],
            greenhouseCompanies: ['stripe'],
            ashbyCompanies: ['linear'],
            leverCompanies: ['palantir'],
            smartrecruitersCompanies: ['Canva'],
            workableCompanies: ['epignosis'],
            recruiteeCompanies: ['bunq'],
            maxItems: 30,
        },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title', 'jobUrl', 'scrapedAt'],
    },
    {
        actor: 'multi-ats-jobs-aggregator',
        label: 'multi-ats-domain-autodetect',
        input: {
            companyPreset: 'custom',
            companyDomains: ['stripe.com', 'linear.app', 'bunq.com', 'https://www.anduril.com/careers'],
            maxItems: 20,
        },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title', 'jobUrl', 'scrapedAt'],
        minAutoDetected: 3,
    },
    {
        actor: 'multi-ats-jobs-aggregator',
        label: 'multi-ats-all-735-ram-check',
        input: {
            companyPreset: 'all-verified-735',
            searchQuery: 'AI Engineer, Machine Learning',
            postedWithinDays: 14,
            sortBy: 'newest',
            maxItems: 25,
        },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title', 'publishedAt', 'jobUrl', 'scrapedAt'],
        maxPeakMb: 480,
    },
    {
        actor: 'kalshi-prediction-markets-api',
        input: { status: 'open', excludeMultivariate: true, maxItems: 10, maxPages: 2 },
        requiredKeys: ['platform', 'ticker', 'eventTicker', 'title', 'status', 'scrapedAt'],
    },
    // Batch #2
    {
        actor: 'polymarket-markets-api',
        input: { activeOnly: true, orderBy: 'volume24hr', maxItems: 10, maxPages: 2 },
        requiredKeys: ['platform', 'marketId', 'question', 'impliedProbabilityPct', 'volume24h', 'marketUrl', 'scrapedAt'],
    },
    {
        actor: 'prediction-markets-odds-diff',
        input: { mode: 'matched', minMatchScore: 0.45, maxMarketsPerVenue: 500, maxItems: 15 },
        requiredKeys: ['recordType', 'matchScore', 'kalshiTicker', 'polymarketId', 'absDiffPct', 'scrapedAt'],
    },
    {
        actor: 'luma-events-api',
        input: { cities: ['sf', 'singapore'], maxPerCity: 10, maxItems: 15 },
        requiredKeys: ['platform', 'eventId', 'citySlug', 'name', 'startAt', 'eventUrl', 'scrapedAt'],
    },
    {
        actor: 'substack-insights-api',
        input: { mode: 'leaderboard', categories: ['technology'], ranking: 'paid', maxPagesPerCategory: 1, maxItems: 15 },
        requiredKeys: ['recordType', 'category', 'rank', 'name', 'publicationUrl', 'scrapedAt'],
    },
    {
        actor: 'substack-insights-api',
        input: { mode: 'posts', publications: ['https://www.lennysnewsletter.com', 'https://www.oneusefulthing.org'], maxPerPublication: 5, maxItems: 10 },
        requiredKeys: ['recordType', 'postId', 'title', 'postDate', 'reactionCount', 'postUrl', 'scrapedAt'],
    },
    {
        actor: 'ycombinator-companies-jobs-api',
        input: { mode: 'both', hiringOnly: true, maxItems: 20 },
        requiredKeys: ['recordType', 'scrapedAt'],
    },
    {
        actor: 'remote-jobs-feed-api',
        input: { sources: ['remoteok', 'remotive', 'arbeitnow', 'himalayas', 'jobicy'], maxItems: 25 },
        requiredKeys: ['source', 'jobId', 'title', 'companyName', 'jobUrl', 'scrapedAt'],
    },
    // Batch #3
    {
        actor: 'web-to-markdown-ai-api',
        input: { urls: ['https://docs.anthropic.com/en/docs/welcome', 'https://modelcontextprotocol.io/introduction'], maxCharsPerPage: 10000, maxItems: 5 },
        requiredKeys: ['url', 'title', 'wordCount', 'estimatedTokens', 'mdPreview'],
    },
    {
        actor: 'website-contact-extractor-api',
        input: { urls: ['https://www.anthropic.com', 'https://www.ycombinator.com/contact'], maxPagesPerDomain: 2 },
        requiredKeys: ['domain', 'url', 'emails', 'emailCount', 'phones', 'scrapedAt'],
    },
    {
        actor: 'email-deliverability-verifier-api',
        input: { emails: ['alex@stripe.com', 'info@anthropic.com', 'test@mailinator.com', 'typo@gmial.com', 'nobody@nonexistent-domain-998877.xyz'] },
        requiredKeys: ['email', 'status', 'deliverabilityScore', 'hasMx', 'mailProvider', 'verifiedAt'],
    },
    {
        actor: 'google-news-headlines-api',
        input: { mode: 'search', queries: ['artificial intelligence'], when: '7d', language: 'en', country: 'US', maxItems: 15 },
        requiredKeys: ['id', 'title', 'sourceName', 'articleUrl', 'publishedAt', 'scrapedAt'],
    },
    {
        actor: 'shopify-store-products-api',
        input: { stores: ['www.allbirds.com', 'colourpop.com'], maxPagesPerStore: 1, maxItems: 20 },
        requiredKeys: ['store', 'productId', 'title', 'priceMin', 'inStock', 'productUrl', 'scrapedAt'],
    },
    {
        actor: 'podcast-directory-episodes-api',
        input: { mode: 'shows', searchTerm: 'artificial intelligence', maxShows: 6, maxItems: 10 },
        requiredKeys: ['recordType', 'showTitle', 'feedUrl', 'episodeCount', 'scrapedAt'],
    },
    {
        actor: 'podcast-directory-episodes-api',
        input: { mode: 'episodes', searchTerm: 'artificial intelligence', maxShows: 3, maxEpisodesPerShow: 3, maxItems: 9 },
        requiredKeys: ['recordType', 'showTitle', 'episodeTitle', 'audioUrl', 'feedUrl', 'scrapedAt'],
    },
];

function runActor(testCase, extraEnv = {}) {
    return new Promise((resolve) => {
        const entry = path.join(root, 'actors', testCase.actor, 'src', 'main.mjs');
        const child = spawn(process.execPath, [entry], {
            env: {
                ...process.env,
                APIFY_LOCAL_TEST: '1',
                APIFY_TEST_INPUT: JSON.stringify(testCase.input),
                APIFY_PRINT_SAMPLE: '1',
                ...extraEnv,
            },
            stdio: ['ignore', 'pipe', 'pipe'],
        });
        let stdout = '';
        let stderr = '';
        child.stdout.on('data', (d) => { stdout += d.toString(); });
        child.stderr.on('data', (d) => { stderr += d.toString(); });
        child.on('close', (code) => {
            const match = stdout.match(/__TEST_RESULT__:(\{[^\r\n]*\})/);
            if (code !== 0 || !match) {
                resolve({ actor: testCase.label || testCase.actor, ok: false, code, stderr: stderr.trim(), stdout: stdout.slice(-400) });
                return;
            }
            const parsed = JSON.parse(match[1]);
            const sample = parsed.sample || {};
            const missing = (testCase.requiredKeys || []).filter((k) => !(k in sample));
            let ok = testCase.allowZero ? true : (parsed.count > 0 && missing.length === 0);
            if (testCase.minAutoDetected && (parsed.autoDetected || 0) < testCase.minAutoDetected) ok = false;
            if (testCase.maxPeakMb && (parsed.peakMb || 0) > testCase.maxPeakMb) ok = false;
            resolve({
                actor: testCase.label || testCase.actor,
                ok,
                count: parsed.count,
                missing,
                peakMb: parsed.peakMb,
                atsList: parsed.atsList,
                autoDetected: parsed.autoDetected,
                skippedAlreadySeen: parsed.skippedAlreadySeen,
                boardsSucceeded: parsed.boardsSucceeded,
                sampleTitle: sample.title || sample.question || sample.name || sample.kalshiTitle || sample.episodeTitle || sample.showTitle || sample.email || sample.domain || sample.ticker || '',
                extra: parsed.stats || parsed.bySource || parsed.byCity || parsed.byStatus || (parsed.withHostEmail !== undefined ? { withHostEmail: parsed.withHostEmail } : undefined) || (parsed.companiesCount !== undefined ? { companiesCount: parsed.companiesCount, jobsCount: parsed.jobsCount } : undefined),
            });
        });
    });
}

const results = await Promise.all(CASES.map((c) => runActor(c)));

// Sequential 2-run stateful KV diff check for `onlyNewJobs`
const tmpKvDir = await fs.mkdtemp(path.join(root, '.tmp-kv-smoke-'));
try {
    const kvCase = {
        actor: 'multi-ats-jobs-aggregator',
        label: 'multi-ats-onlyNewJobs-kv-diff',
        input: {
            companyPreset: 'custom',
            ashbyCompanies: ['linear'],
            onlyNewJobs: true,
            stateStoreName: 'smoke-test-kv',
            maxItems: 20,
        },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title'],
    };
    const r1 = await runActor(kvCase, { APIFY_LOCAL_KV_DIR: tmpKvDir });
    const r2 = await runActor({ ...kvCase, allowZero: true, requiredKeys: [] }, { APIFY_LOCAL_KV_DIR: tmpKvDir });
    const kvOk = r1.ok && r1.count > 0 && r2.count === 0 && (r2.skippedAlreadySeen || 0) >= r1.count;
    results.push({
        actor: 'multi-ats-onlyNewJobs-kv-diff',
        ok: kvOk,
        run1Count: r1.count,
        run2Count: r2.count,
        run2Skipped: r2.skippedAlreadySeen,
    });
} finally {
    await fs.rm(tmpKvDir, { recursive: true, force: true });
}

let failed = 0;
for (const r of results) {
    console.log(JSON.stringify(r));
    if (!r.ok) failed++;
}
if (failed > 0) {
    console.error(`\n[SMOKE TEST FAILED] ${failed}/${results.length} checks failed.`);
    process.exit(1);
}
console.log(`\n[SMOKE TEST PASSED] ${results.length}/${results.length} checks verified live.`);
