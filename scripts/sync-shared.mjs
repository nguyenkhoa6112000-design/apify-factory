import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = path.join(root, 'shared');
const actorsDir = path.join(root, 'actors');

const ACTOR_LIBS = {
    // Batch #1
    'greenhouse-jobs-api': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs'],
    'ashby-jobs-api': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs'],
    'lever-jobs-api': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs'],
    'smartrecruiters-jobs-api': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs'],
    'multi-ats-jobs-aggregator': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs', 'ats-directory.mjs', 'b2b-signals.mjs'],
    'kalshi-prediction-markets-api': ['runtime.mjs', 'http.mjs', 'kalshi-adapter.mjs'],
    // Batch #2
    'polymarket-markets-api': ['runtime.mjs', 'http.mjs', 'polymarket-adapter.mjs'],
    'prediction-markets-odds-diff': ['runtime.mjs', 'http.mjs', 'kalshi-adapter.mjs', 'polymarket-adapter.mjs', 'odds-diff-adapter.mjs'],
    'luma-events-api': ['runtime.mjs', 'http.mjs', 'luma-adapter.mjs'],
    'substack-insights-api': ['runtime.mjs', 'http.mjs', 'substack-adapter.mjs'],
    'ycombinator-companies-jobs-api': ['runtime.mjs', 'http.mjs', 'yc-adapter.mjs'],
    'remote-jobs-feed-api': ['runtime.mjs', 'http.mjs', 'remote-jobs-adapter.mjs'],
    // Batch #3
    'web-to-markdown-ai-api': ['runtime.mjs', 'http.mjs', 'web-markdown-adapter.mjs'],
    'website-contact-extractor-api': ['runtime.mjs', 'http.mjs', 'web-markdown-adapter.mjs', 'contact-extractor-adapter.mjs'],
    'email-deliverability-verifier-api': ['runtime.mjs', 'http.mjs', 'email-verifier-adapter.mjs'],
    'google-news-headlines-api': ['runtime.mjs', 'http.mjs', 'google-news-adapter.mjs'],
    'shopify-store-products-api': ['runtime.mjs', 'http.mjs', 'web-markdown-adapter.mjs', 'shopify-adapter.mjs'],
    'podcast-directory-episodes-api': ['runtime.mjs', 'http.mjs', 'web-markdown-adapter.mjs', 'podcast-adapter.mjs'],
};

for (const [actor, files] of Object.entries(ACTOR_LIBS)) {
    const libDir = path.join(actorsDir, actor, 'src', 'lib');
    await fs.mkdir(libDir, { recursive: true });
    for (const file of files) {
        await fs.copyFile(path.join(sharedDir, file), path.join(libDir, file));
    }
    console.log(`[SYNC] ${actor}: copied ${files.join(', ')}`);
}
