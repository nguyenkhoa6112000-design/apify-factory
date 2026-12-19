import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mapWithConcurrency } from '../shared/http.mjs';
import { fetchAtsBoard, matchesFilters } from '../shared/ats-adapters.mjs';
import { PRESETS_V2 } from '../shared/ats-directory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(root, 'docs');

function parseAnnualUsdRange(compStr) {
    if (!compStr || typeof compStr !== 'string') return { minUsd: null, maxUsd: null };
    const s = compStr.replace(/,/g, '');
    // Reject non-USD currencies including prefixed dollars like MX$, CA$, A$, NZ$, HK$, S$, R$, MXV
    if (/(?:\b(EUR|GBP|CAD|AUD|PLN|INR|BRL|MXN|MXV|JPY|CHF|SEK|NOK|DKK|SGD|HKD|NZD|ZAR|COP|ARS|CLP|PHP|IDR|MYR|THB|KRW|CNY|TWD|ILS|TRY|CZK|HUF|RON)\b|[€£¥₹]|(?:\b(?:MX|CA|AU|NZ|HK|SG|TW|AR|CL|CO|NT|A|C|R|S)\$))/i.test(s)) {
        return { minUsd: null, maxUsd: null };
    }
    if (!/(?:^|[^A-Za-z])\$|\bUSD\b|\bUS\$/i.test(s)) {
        return { minUsd: null, maxUsd: null };
    }
    if (/\/\s*(hr|hour|hourly|mo|month|monthly|wk|week|day|daily)\b|\bper\s+(hour|month|week|day)\b/i.test(s)) {
        return { minUsd: null, maxUsd: null };
    }
    const nums = [];
    const re = /(?:\$|USD\s*|US\$\s*)(\d+(?:\.\d+)?)\s*([kKmM])?/g;
    let m;
    while ((m = re.exec(s)) !== null) {
        let v = Number(m[1]);
        const unit = (m[2] || '').toLowerCase();
        if (unit === 'm') v *= 1000000;
        else if (unit === 'k') v *= 1000;
        else if (v >= 40 && v <= 999 && /\d\s*[kK]\b/.test(s)) v *= 1000;
        if (v >= 35000 && v <= 1500000) nums.push(Math.round(v));
    }
    if (nums.length === 0) return { minUsd: null, maxUsd: null };
    nums.sort((a, b) => a - b);
    return { minUsd: nums[0], maxUsd: nums[nums.length - 1] };
}

function classifyRole(title = '', dept = '') {
    const t = `${title} ${dept}`.toLowerCase();
    if (/\b(ai|ml|machine learning|llm|research scientist|applied scientist|deep learning|nlp|computer vision|inference|genai|agent)\b/.test(t)) return 'AI / ML';
    if (/\b(engineer|developer|architect|devops|sre|infrastructure|platform|backend|frontend|full[\s-]?stack|mobile|ios|android|security|systems|firmware|qa|test)\b/.test(t)) return 'Engineering';
    if (/\b(data|analytics|bi\b|economist|quant|statistician)\b/.test(t)) return 'Data';
    if (/\b(product|design|ux|ui\b|brand|creative|researcher)\b/.test(t)) return 'Product & Design';
    if (/\b(sales|account executive|sdr|bdr|revenue|gtm|marketing|growth|partnerships|customer success|solutions engineer|forward deployed)\b/.test(t)) return 'Sales & GTM';
    return 'Operations & Other';
}

function csvEscape(val) {
    const s = val == null ? '' : String(val);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
}

const preset = PRESETS_V2['salary-transparent'];
const tasks = [];
for (const ats of ['ashby', 'lever', 'recruitee']) {
    for (const slug of (preset[ats] || [])) {
        tasks.push({ ats, slug });
    }
}

console.log(`[LEAD MAGNET] Fetching remote jobs with published salaries across ${tasks.length} salary-transparent boards...`);
const filters = { remoteOnly: true, hasSalaryOnly: true };

const results = await mapWithConcurrency(tasks, 12, async ({ ats, slug }) => {
    const res = await fetchAtsBoard(ats, slug, { includeDescription: false });
    if (!res.ok) return [];
    return res.jobs.filter((j) => matchesFilters(j, filters));
});

const seen = new Set();
const jobs = [];
for (const list of results) {
    for (const j of list) {
        const key = `${j.ats}:${j.companySlug}:${j.jobId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const { minUsd, maxUsd } = parseAnnualUsdRange(j.compensation);
        jobs.push({
            id: key,
            ats: j.ats,
            company: j.companyName || j.companySlug,
            slug: j.companySlug,
            title: j.title,
            category: classifyRole(j.title, j.department || j.team || ''),
            department: j.department || j.team || '',
            location: j.location || 'Remote',
            country: j.country || '',
            employmentType: j.employmentType || '',
            compensation: j.compensation,
            minUsd,
            maxUsd,
            publishedAt: j.publishedAt || '',
            jobUrl: j.jobUrl || j.applyUrl || '',
        });
    }
}

jobs.sort((a, b) => (Date.parse(b.publishedAt || '') || 0) - (Date.parse(a.publishedAt || '') || 0));

const uniqueCompanies = new Set(jobs.map((j) => j.slug.toLowerCase())).size;
const usdMids = jobs
    .filter((j) => j.minUsd && j.maxUsd)
    .map((j) => Math.round((j.minUsd + j.maxUsd) / 2))
    .sort((a, b) => a - b);
const medianUsd = usdMids.length ? usdMids[Math.floor(usdMids.length / 2)] : null;
const maxUsd = jobs.reduce((m, j) => (j.maxUsd && j.maxUsd > m ? j.maxUsd : m), 0);
const over200k = jobs.filter((j) => (j.maxUsd || j.minUsd || 0) >= 200000).length;

const byCategory = {};
const byAts = {};
for (const j of jobs) {
    byCategory[j.category] = (byCategory[j.category] || 0) + 1;
    byAts[j.ats] = (byAts[j.ats] || 0) + 1;
}

const meta = {
    generatedAt: new Date().toISOString(),
    totalJobs: jobs.length,
    uniqueCompanies,
    boardsScanned: tasks.length,
    medianUsd,
    maxUsd,
    over200k,
    byCategory,
    byAts,
    actorUrl: 'https://apify.com/fastdata-studio/multi-ats-jobs-aggregator-api',
    smartRecruitersUrl: 'https://apify.com/fastdata-studio/smartrecruiters-jobs-api-scraper',
};

await fs.mkdir(docsDir, { recursive: true });
await fs.writeFile(path.join(docsDir, 'jobs.json'), JSON.stringify({ meta, jobs }), 'utf8');

const csvHeaders = [
    'Company', 'Title', 'Category', 'Department', 'Compensation',
    'Min_USD', 'Max_USD', 'Location', 'Country', 'Employment_Type',
    'ATS', 'Published_At', 'Job_URL',
];
const csvLines = [csvHeaders.join(',')];
for (const j of jobs) {
    csvLines.push([
        j.company, j.title, j.category, j.department, j.compensation,
        j.minUsd ?? '', j.maxUsd ?? '', j.location, j.country, j.employmentType,
        j.ats, j.publishedAt, j.jobUrl,
    ].map(csvEscape).join(','));
}
// UTF-8 BOM for clean Excel / Google Sheets opening
await fs.writeFile(path.join(docsDir, 'remote-tech-ai-salaries.csv'), '\uFEFF' + csvLines.join('\r\n'), 'utf8');

// Copy n8n workflow JSON into docs/ for 1-click download on GitHub Pages
await fs.copyFile(
    path.join(root, 'growth', 'n8n-multi-ats-hiring-signals.json'),
    path.join(docsDir, 'n8n-multi-ats-hiring-signals.json')
);

console.log('[LEAD MAGNET DONE]', JSON.stringify(meta, null, 2));
