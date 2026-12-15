import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { fetchWebToMarkdown } from './lib/web-markdown-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    urls: Array.isArray(input.urls) && input.urls.length > 0
        ? input.urls
        : ['https://docs.anthropic.com/en/docs/welcome', 'https://modelcontextprotocol.io/introduction'],
    crawlSubpages: Boolean(input.crawlSubpages),
    maxSubpagesPerUrl: Math.max(1, Number(input.maxSubpagesPerUrl) || 3),
    maxCharsPerPage: input.maxCharsPerPage === 0 ? 0 : Math.max(500, Number(input.maxCharsPerPage) || 25000),
    includeLinks: Boolean(input.includeLinks),
    maxItems: Math.max(1, Number(input.maxItems) || 25),
};

logInfo('Starting Web-to-Markdown & AI Reader API', { urls: opts.urls.length, crawlSubpages: opts.crawlSubpages });

const items = await fetchWebToMarkdown(opts);
for (let i = 0; i < items.length; i += 25) {
    await pushItems(items.slice(i, i + 25));
}

await setSummary('OUTPUT', {
    platform: 'web-to-markdown-ai',
    requestedUrls: opts.urls.length,
    totalReturned: items.length,
    totalEstimatedTokens: items.reduce((s, x) => s + (x.estimatedTokens || 0), 0),
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({
        count: local.length,
        sample: local[0] ? { url: local[0].url, title: local[0].title, wordCount: local[0].wordCount, estimatedTokens: local[0].estimatedTokens, mdPreview: local[0].markdown.slice(0, 140) } : null,
    }));
}

await exitRuntime(`Done: converted ${items.length} web page(s) to AI-ready Markdown.`);
