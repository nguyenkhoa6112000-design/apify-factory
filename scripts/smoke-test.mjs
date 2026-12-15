import { spawn } from 'node:child_process';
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
        input: {
            sources: ['greenhouse', 'ashby', 'lever', 'smartrecruiters'],
            greenhouseCompanies: ['stripe'],
            ashbyCompanies: ['linear'],
            leverCompanies: ['palantir'],
            smartrecruitersCompanies: ['Canva'],
            maxItems: 20,
        },
        requiredKeys: ['ats', 'companySlug', 'jobId', 'title', 'jobUrl', 'scrapedAt'],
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
];

function runActor(testCase) {
    return new Promise((resolve) => {
        const entry = path.join(root, 'actors', testCase.actor, 'src', 'main.mjs');
        const child = spawn(process.execPath, [entry], {
            env: {
                ...process.env,
                APIFY_LOCAL_TEST: '1',
                APIFY_TEST_INPUT: JSON.stringify(testCase.input),
                APIFY_PRINT_SAMPLE: '1',
            },
            stdio: ['ignore', 'pipe', 'pipe'],
        });
        let stdout = '';
        let stderr = '';
        child.stdout.on('data', (d) => { stdout += d.toString(); });
        child.stderr.on('data', (d) => { stderr += d.toString(); });
        child.on('close', (code) => {
            const match = stdout.match(/__TEST_RESULT__:(\{[\s\S]*\})/);
            if (code !== 0 || !match) {
                resolve({ actor: testCase.actor, ok: false, code, stderr: stderr.trim(), stdout: stdout.slice(-400) });
                return;
            }
            const parsed = JSON.parse(match[1]);
            const sample = parsed.sample || {};
            const missing = testCase.requiredKeys.filter((k) => !(k in sample));
            const ok = parsed.count > 0 && missing.length === 0;
            resolve({
                actor: testCase.actor,
                ok,
                count: parsed.count,
                missing,
                sampleTitle: sample.title || sample.question || sample.name || sample.kalshiTitle || sample.ticker || '',
                extra: parsed.stats || parsed.bySource || parsed.byCity || (parsed.companiesCount !== undefined ? { companiesCount: parsed.companiesCount, jobsCount: parsed.jobsCount } : undefined),
            });
        });
    });
}

const results = await Promise.all(CASES.map(runActor));
let failed = 0;
for (const r of results) {
    console.log(JSON.stringify(r));
    if (!r.ok) failed++;
}
if (failed > 0) {
    console.error(`\n[SMOKE TEST FAILED] ${failed}/${results.length} actors failed.`);
    process.exit(1);
}
console.log(`\n[SMOKE TEST PASSED] ${results.length}/${results.length} actors verified live.`);
