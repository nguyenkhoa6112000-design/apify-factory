import {
    initRuntime,
    getInput,
    pushItems,
    setSummary,
    getNamedStoreValue,
    setNamedStoreValue,
    logInfo,
    logWarn,
    getLocalItems,
    exitRuntime,
} from './lib/runtime.mjs';
import { mapWithConcurrency } from './lib/http.mjs';
import {
    fetchAtsBoard,
    detectAtsFromDomain,
    matchesFilters,
} from './lib/ats-adapters.mjs';
import { PRESETS_V2 } from './lib/ats-directory.mjs';

const ALL_SOURCES = ['workday', 'greenhouse', 'ashby', 'lever', 'smartrecruiters', 'workable', 'recruitee'];
const SALARY_CAPABLE_SOURCES = new Set(['ashby', 'lever', 'recruitee']);
const MAX_STORED_SEEN_IDS = 100000;

await initRuntime();

const input = await getInput();
const allowed = new Set(ALL_SOURCES);
let sources = (Array.isArray(input.sources) && input.sources.length > 0
    ? input.sources
    : ALL_SOURCES
).map((s) => String(s).toLowerCase().trim()).filter((s) => allowed.has(s));

if (sources.length === 0) sources = [...ALL_SOURCES];

const maxItems = Math.max(1, Number(input.maxItems) || 200);
const includeDescription = Boolean(input.includeDescription);
const onlyNewJobs = Boolean(input.onlyNewJobs);
const stateStoreName = typeof input.stateStoreName === 'string' && input.stateStoreName.trim()
    ? input.stateStoreName.trim().replace(/[^a-zA-Z0-9-]/g, '-').slice(0, 63)
    : 'multi-ats-seen-jobs';
const rawStateRecord = (typeof input.stateRecordName === 'string' && input.stateRecordName.trim())
    ? input.stateRecordName
    : input.stateKey;
const stateKey = typeof rawStateRecord === 'string' && rawStateRecord.trim()
    ? rawStateRecord.trim().replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64)
    : 'seen_v2';

const queryTokens = typeof input.searchQuery === 'string' && input.searchQuery.trim()
    ? input.searchQuery.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
const mergedKeywords = [
    ...queryTokens,
    ...(Array.isArray(input.keywords) ? input.keywords : []),
];

const filters = {
    keywords: mergedKeywords,
    excludeKeywords: Array.isArray(input.excludeKeywords) ? input.excludeKeywords : [],
    locations: Array.isArray(input.locations) ? input.locations : [],
    departments: Array.isArray(input.departments) ? input.departments : [],
    remoteOnly: Boolean(input.remoteOnly),
    hasSalaryOnly: Boolean(input.hasSalaryOnly),
    postedWithinDays: Number(input.postedWithinDays) || 0,
};

// Only Ashby, Lever & Recruitee publish structured compensation fields in public endpoints;
// skipping Greenhouse/SmartRecruiters/Workable when hasSalaryOnly=true saves 300+ requests & RAM.
if (filters.hasSalaryOnly) {
    sources = sources.filter((s) => SALARY_CAPABLE_SOURCES.has(s));
}

const customByAts = {
    workday: Array.isArray(input.workdayCompanies) ? input.workdayCompanies.filter(Boolean) : [],
    greenhouse: Array.isArray(input.greenhouseCompanies) ? input.greenhouseCompanies.filter(Boolean) : [],
    ashby: Array.isArray(input.ashbyCompanies) ? input.ashbyCompanies.filter(Boolean) : [],
    lever: Array.isArray(input.leverCompanies) ? input.leverCompanies.filter(Boolean) : [],
    smartrecruiters: Array.isArray(input.smartrecruitersCompanies) ? input.smartrecruitersCompanies.filter(Boolean) : [],
    workable: Array.isArray(input.workableCompanies) ? input.workableCompanies.filter(Boolean) : [],
    recruitee: Array.isArray(input.recruiteeCompanies) ? input.recruiteeCompanies.filter(Boolean) : [],
};

const companyDomains = Array.isArray(input.companyDomains)
    ? [...new Set(input.companyDomains.map((d) => String(d || '').trim()).filter(Boolean))]
    : [];

// Auto-detect ATS boards from company domains / career URLs
const detectedBoards = [];
const failedDomains = [];
if (companyDomains.length > 0) {
    logInfo(`Auto-detecting ATS platforms for ${companyDomains.length} company domains/URLs...`);
    const detResults = await mapWithConcurrency(companyDomains, 6, (dom) => detectAtsFromDomain(dom, ALL_SOURCES));
    for (const det of detResults) {
        if (det.detected && det.ats && det.slug) {
            detectedBoards.push(det);
            if (!customByAts[det.ats]) customByAts[det.ats] = [];
            customByAts[det.ats].push(det.slug);
        } else {
            failedDomains.push(det.input);
            logWarn(`Could not auto-detect supported ATS for domain: ${det.input}`);
        }
    }
    logInfo(`Auto-detected ${detectedBoards.length}/${companyDomains.length} ATS boards`, {
        detected: detectedBoards.map((d) => `${d.input} -> ${d.ats}:${d.slug} (${d.method})`),
    });
}

const hasCustomBoards = Object.values(customByAts).some((arr) => arr.length > 0);
const rawPreset = typeof input.companyPreset === 'string' ? input.companyPreset.trim() : '';
let activePreset = 'custom';
if (rawPreset && rawPreset !== 'custom' && PRESETS_V2[rawPreset]) {
    activePreset = rawPreset;
} else if (!rawPreset && !hasCustomBoards) {
    activePreset = mergedKeywords.length > 0 || filters.hasSalaryOnly || filters.remoteOnly
        ? 'all-verified-750'
        : 'top-ai-tech';
}

const dedupe = (list) => {
    const out = [];
    const seenLow = new Set();
    for (const raw of list) {
        const s = String(raw || '').trim();
        if (!s) continue;
        const k = s.toLowerCase();
        if (seenLow.has(k)) continue;
        seenLow.add(k);
        out.push(s);
    }
    return out;
};

const presetObj = PRESETS_V2[activePreset] || {};

// Interleave tasks across ATS platforms so heavy boards never spike heap simultaneously
const queues = sources.map((ats) => {
    const slugs = activePreset === 'custom'
        ? dedupe(customByAts[ats] || [])
        : dedupe([...(presetObj[ats] || []), ...(customByAts[ats] || [])]);
    return slugs.map((slug) => ({ ats, slug }));
});
const tasks = [];
let progressed = true;
while (progressed) {
    progressed = false;
    for (const q of queues) {
        if (q.length > 0) {
            tasks.push(q.shift());
            progressed = true;
        }
    }
}

const sortBy = input.sortBy === 'newest' || (input.sortBy !== 'balanced' && (filters.postedWithinDays > 0 || onlyNewJobs))
    ? 'newest'
    : 'balanced';

// Load previous seen job keys if incremental delta monitoring (`onlyNewJobs`) is enabled
let prevSeenSet = new Set();
if (onlyNewJobs) {
    const prevState = await getNamedStoreValue(stateStoreName, stateKey);
    if (Array.isArray(prevState?.seenIds)) {
        prevSeenSet = new Set(prevState.seenIds);
    }
    logInfo('Incremental monitoring (onlyNewJobs) enabled', {
        stateStoreName,
        stateKey,
        previouslySeenJobs: prevSeenSet.size,
    });
}

logInfo('Starting Multi-ATS Jobs Aggregator v2.1', {
    companyPreset: activePreset,
    sortBy,
    sources,
    boards: tasks.length,
    autoDetectedDomains: detectedBoards.length,
    keywords: mergedKeywords,
    remoteOnly: filters.remoteOnly,
    hasSalaryOnly: filters.hasSalaryOnly,
    postedWithinDays: filters.postedWithinDays,
    onlyNewJobs,
    maxItems,
});

const perBoardCap = Math.max(25, Math.min(150, Math.ceil((maxItems * 2) / Math.max(1, tasks.length))));
// Immediate in-worker filtering + tuned concurrency keeps 500+ boards comfortably inside 512MB RAM
const concurrency = tasks.length > 150 ? 10 : (tasks.length > 25 ? 7 : 6);
const perBoardRetain = sortBy === 'newest'
    ? Math.min(maxItems, 200)
    : Math.min(maxItems, Math.max(8, Math.ceil((maxItems * 2) / Math.max(1, tasks.length)) + 8));

let totalMatched = 0;
let skippedAlreadySeen = 0;
const newlyObservedKeys = [];

const results = await mapWithConcurrency(tasks, concurrency, async ({ ats, slug }) => {
    const workdaySearch = ats === 'workday' && mergedKeywords.length === 1 ? mergedKeywords[0] : '';
    const res = await fetchAtsBoard(ats, slug, { includeDescription, maxPerCompany: perBoardCap, searchText: workdaySearch });
    if (!res.ok) {
        logWarn(`Skipped ${ats}:${slug}`, { error: res.error, status: res.status });
        return { ats, ok: false, jobs: [] };
    }

    // Filter immediately inside the worker so unmatched/old jobs are garbage-collected right away
    let matched = [];
    for (const j of res.jobs) {
        if (!matchesFilters(j, filters)) continue;
        totalMatched++;
        if (onlyNewJobs) {
            const key = `${j.ats}:${j.companySlug}:${j.jobId}`;
            if (prevSeenSet.has(key)) {
                skippedAlreadySeen++;
                continue;
            }
            newlyObservedKeys.push(key);
        }
        matched.push(j);
    }

    if (sortBy === 'newest' && matched.length > 1) {
        matched.sort((a, b) => (Date.parse(b.publishedAt || '') || 0) - (Date.parse(a.publishedAt || '') || 0));
    }
    if (matched.length > perBoardRetain) {
        matched = matched.slice(0, perBoardRetain);
    }
    return { ats, ok: true, jobs: matched };
});

const seen = new Set();
const out = [];

if (sortBy === 'newest') {
    const allMatched = [];
    for (const r of results) {
        if (!r.ok) continue;
        for (const job of r.jobs) {
            const key = `${job.ats}:${job.companySlug}:${job.jobId}`;
            if (seen.has(key)) continue;
            seen.add(key);
            allMatched.push(job);
        }
    }
    allMatched.sort((a, b) => (Date.parse(b.publishedAt || '') || 0) - (Date.parse(a.publishedAt || '') || 0));
    out.push(...allMatched.slice(0, maxItems));
} else {
    const buckets = results.filter((r) => r.ok && r.jobs.length > 0).map((r) => ({
        ats: r.ats,
        jobs: r.jobs,
        idx: 0,
    }));

    let added = true;
    while (out.length < maxItems && added) {
        added = false;
        for (const bucket of buckets) {
            while (bucket.idx < bucket.jobs.length) {
                const job = bucket.jobs[bucket.idx++];
                const key = `${job.ats}:${job.companySlug}:${job.jobId}`;
                if (seen.has(key)) continue;
                seen.add(key);
                out.push(job);
                added = true;
                break;
            }
            if (out.length >= maxItems) break;
        }
    }
}

for (let i = 0; i < out.length; i += 50) {
    await pushItems(out.slice(i, i + 50));
}

// Persist updated seen job keys for incremental monitoring
let totalStoredSeenIds = prevSeenSet.size;
if (onlyNewJobs && newlyObservedKeys.length > 0) {
    const mergedSeen = [...prevSeenSet, ...new Set(newlyObservedKeys)];
    const trimmed = mergedSeen.length > MAX_STORED_SEEN_IDS
        ? mergedSeen.slice(mergedSeen.length - MAX_STORED_SEEN_IDS)
        : mergedSeen;
    totalStoredSeenIds = trimmed.length;
    await setNamedStoreValue(stateStoreName, stateKey, {
        seenIds: trimmed,
        updatedAt: new Date().toISOString(),
        lastNewCount: out.length,
    });
}

const byAts = {};
for (const j of out) byAts[j.ats] = (byAts[j.ats] || 0) + 1;

const summary = {
    version: '2.1',
    companyPreset: activePreset,
    sortBy,
    sources,
    boardsRequested: tasks.length,
    boardsSucceeded: results.filter((r) => r.ok).length,
    autoDetectedDomains: detectedBoards,
    undetectedDomains: failedDomains,
    onlyNewJobs,
    stateStoreName: onlyNewJobs ? stateStoreName : null,
    skippedAlreadySeen: onlyNewJobs ? skippedAlreadySeen : 0,
    totalStoredSeenIds: onlyNewJobs ? totalStoredSeenIds : 0,
    totalMatched,
    totalReturned: out.length,
    byAts,
    finishedAt: new Date().toISOString(),
};
await setSummary('OUTPUT', summary);

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const items = getLocalItems();
    const peakMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
    console.log('__TEST_RESULT__:' + JSON.stringify({
        count: items.length,
        totalMatched,
        skippedAlreadySeen,
        boardsSucceeded: summary.boardsSucceeded,
        autoDetected: detectedBoards.length,
        peakMb,
        atsList: Object.keys(byAts).sort(),
        sample: items[0] || null,
    }));
}

await exitRuntime(
    `Done: returned ${out.length}/${totalMatched} jobs${onlyNewJobs ? ` (onlyNewJobs, skipped ${skippedAlreadySeen} seen)` : ''} across ${summary.boardsSucceeded}/${summary.boardsRequested} boards (${Object.keys(byAts).join(', ') || 'none'}).`
);
