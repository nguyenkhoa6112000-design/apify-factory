import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = path.join(root, 'shared');
const actorsDir = path.join(root, 'actors');

const ACTOR_LIBS = {
    'greenhouse-jobs-api': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs'],
    'ashby-jobs-api': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs'],
    'lever-jobs-api': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs'],
    'smartrecruiters-jobs-api': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs'],
    'multi-ats-jobs-aggregator': ['runtime.mjs', 'http.mjs', 'ats-adapters.mjs'],
    'kalshi-prediction-markets-api': ['runtime.mjs', 'http.mjs', 'kalshi-adapter.mjs'],
};

for (const [actor, files] of Object.entries(ACTOR_LIBS)) {
    const libDir = path.join(actorsDir, actor, 'src', 'lib');
    await fs.mkdir(libDir, { recursive: true });
    for (const file of files) {
        await fs.copyFile(path.join(sharedDir, file), path.join(libDir, file));
    }
    console.log(`[SYNC] ${actor}: copied ${files.join(', ')}`);
}
