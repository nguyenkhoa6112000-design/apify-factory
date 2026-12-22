#!/usr/bin/env node
/**
 * Generate live B2B Buying-Intent & Tech-Stack Sample Dataset (JSON + CSV)
 * Powered directly by our pure-HTTP 7-ATS + v3.0 Tech Stack engine.
 * Outputs:
 *   - docs/data/b2b-signals-sample.json
 *   - docs/b2b-hiring-intent-sample.csv
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mapWithConcurrency } from '../shared/http.mjs';
import { fetchAtsBoard } from '../shared/ats-adapters.mjs';
import { PRESETS_V2 } from '../shared/ats-directory.mjs';
import { detectTechStack, classifyRoleFunction, computeCompanySignal } from '../shared/b2b-signals.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const docsDir = path.join(root, 'docs');
const dataDir = path.join(docsDir, 'data');

// Merge top-ai-tech + fintech-saas (high-growth US/EU B2B SaaS, Fintech & AI ICPs)
const combinedByAts = {};
for (const presetName of ['top-ai-tech', 'fintech-saas']) {
    const preset = PRESETS_V2[presetName] || {};
    for (const [ats, list] of Object.entries(preset)) {
        if (!combinedByAts[ats]) combinedByAts[ats] = new Set();
        for (const s of list) combinedByAts[ats].add(s);
    }
}

const tasks = [];
for (const [ats, set] of Object.entries(combinedByAts)) {
    for (const slug of set) tasks.push({ ats, slug });
}

console.log(`[B2B SAMPLE] Scanning ${tasks.length} live high-growth boards for Tech Stack & Buying Intent...`);
const startedAt = Date.now();

const results = await mapWithConcurrency(tasks, 4, async ({ ats, slug }) => {
    const res = await fetchAtsBoard(ats, slug, { includeDescription: true, maxPerCompany: 120 });
    if (!res.ok || !res.jobs.length) return null;

    for (const j of res.jobs) {
        j.roleCategory = classifyRoleFunction(j.title, j.department, j.team);
        j.detectedTechStack = detectTechStack(`${j.title || ''} ${j.department || ''} ${j.team || ''} ${j.descriptionText || ''}`);
        j.descriptionText = null;
    }

    const sig = computeCompanySignal({
        ats,
        slug,
        companyName: res.jobs[0]?.companyName || slug,
        jobs: res.jobs,
    });
    return sig;
});

const signals = results
    .filter(Boolean)
    .sort((a, b) =>
        b.buyingIntentScore - a.buyingIntentScore ||
        b.recentRoles14d - a.recentRoles14d ||
        b.openRoles - a.openRoles
    );

const generatedAt = new Date().toISOString();
const totalOpenRoles = signals.reduce((s, c) => s + c.openRoles, 0);
const totalSalesRoles = signals.reduce((s, c) => s + c.salesRoles, 0);
const totalAiRoles = signals.reduce((s, c) => s + c.aiRoles, 0);

const techFreq = new Map();
for (const c of signals) {
    for (const t of c.detectedTechStack) {
        techFreq.set(t, (techFreq.get(t) || 0) + 1);
    }
}
const topTech = [...techFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 24)
    .map(([name, count]) => ({ name, count }));

await fs.mkdir(dataDir, { recursive: true });
await fs.writeFile(
    path.join(dataDir, 'b2b-signals-sample.json'),
    JSON.stringify({
        generatedAt,
        companyCount: signals.length,
        totalOpenRoles,
        totalSalesRoles,
        totalAiRoles,
        topTech,
        companies: signals,
    }, null, 2),
    'utf8'
);

const csvEsc = (v) => {
    const s = String(v ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const headers = [
    'Company', 'ATS', 'Buying_Intent_Score', 'Intent_Tier',
    'Open_Roles', 'New_Roles_14d', 'Hiring_Velocity_Pct',
    'Sales_GTM_Roles', 'AI_ML_Roles', 'Eng_Roles', 'Remote_Roles',
    'Roles_With_Salary', 'Sample_Salary', 'Detected_Tech_Stack',
    'Hiring_Signal_Summary', 'Newest_Posting_At', 'Board_URL',
];
const csvLines = [
    headers.join(','),
    ...signals.map((c) => [
        c.companyName, c.ats, c.buyingIntentScore, c.buyingIntentTier,
        c.openRoles, c.recentRoles14d, c.hiringVelocityPct,
        c.salesRoles, c.aiRoles, c.engRoles, c.remoteRoles,
        c.rolesWithSalary, c.sampleSalary || '', c.detectedTechStack.join('; '),
        c.hiringSignalSummary, c.newestPublishedAt || '', c.boardUrl || '',
    ].map(csvEsc).join(',')),
];
await fs.writeFile(path.join(docsDir, 'b2b-hiring-intent-sample.csv'), csvLines.join('\n'), 'utf8');

const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
console.log(`[B2B SAMPLE] Done in ${elapsed}s | ${signals.length} companies | ${totalOpenRoles} open roles | ${totalSalesRoles} Sales/GTM | ${totalAiRoles} AI/ML`);
console.log('Top 8 companies:');
for (const c of signals.slice(0, 8)) {
    console.log(`  [${c.buyingIntentScore}] ${c.companyName} (${c.ats}) | ${c.openRoles} roles (${c.recentRoles14d} new 14d, ${c.salesRoles} Sales, ${c.aiRoles} AI) | Stack: ${c.detectedTechStack.slice(0, 6).join(', ')}`);
}
