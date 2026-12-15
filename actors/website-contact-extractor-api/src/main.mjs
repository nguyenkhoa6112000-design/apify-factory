import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { extractWebsiteContacts } from './lib/contact-extractor-adapter.mjs';

await initRuntime();

const input = await getInput();
const opts = {
    urls: Array.isArray(input.urls) && input.urls.length > 0
        ? input.urls
        : ['https://www.anthropic.com', 'https://www.ycombinator.com/contact', 'https://linear.app'],
    maxPagesPerDomain: Math.max(1, Math.min(10, Number(input.maxPagesPerDomain) || 4)),
    includeTechStack: input.includeTechStack !== false,
};

logInfo('Starting Website Contact Extractor API', { domains: opts.urls.length, maxPagesPerDomain: opts.maxPagesPerDomain });

const items = await extractWebsiteContacts(opts);
for (let i = 0; i < items.length; i += 50) {
    await pushItems(items.slice(i, i + 50));
}

await setSummary('OUTPUT', {
    platform: 'website-contact-extractor',
    domainsProcessed: items.length,
    domainsWithEmails: items.filter((x) => x.emailCount > 0).length,
    totalEmailsFound: items.reduce((s, x) => s + x.emailCount, 0),
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, sample: local[0] || null }));
}

await exitRuntime(`Done: enriched ${items.length} website(s) with public contact details & social links.`);
