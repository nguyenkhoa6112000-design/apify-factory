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
import {
    detectTechStack,
    classifyRoleFunction,
    computeCompanySignal,
} from './lib/b2b-signals.mjs';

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

const outputMode = input.outputMode === 'companies' ? 'companies' : 'jobs';
const maxItems = Math.max(1, Number(input.maxItems) || 200);
const includeDescription = Boolean(input.includeDescription);
const extractTechStack = input.extractTechStack !== false;
const techStackFilter = Array.isArray(input.techStackFilter)
    ? input.techStackFilter.map((t) => String(t || '').trim().toLowerCase()).filter(Boolean)
    : (typeof input.techStackFilter === 'string' && input.techStackFilter.trim()
        ? input.techStackFilter.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
        : []);
const minBuyingIntentScore = Math.max(0, Math.min(100, Number(input.minBuyingIntentScore) || 0));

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

const hasActiveJobFilters =
    filters.keywords.length > 0 ||
    filters.excludeKeywords.length > 0 ||
    filters.locations.length > 0 ||
    filters.departments.length > 0 ||
    filters.remoteOnly ||
    filters.hasSalaryOnly ||
    filters.postedWithinDays > 0;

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

// Fetch full JD descriptions for tech-stack detection when board count is moderate or tech filter / company mode is active,
// then discard descriptionText immediately after scanning if includeDescription=false to keep RAM well under 512MB.
const fetchDescForScan = includeDescription || (extractTechStack && (tasks.length <= 85 || techStackFilter.length > 0 || outputMode === 'companies'));

logInfo('Starting Multi-ATS Tech Stack & B2B Hiring Signals API v3.0', {
    outputMode,
    companyPreset: activePreset,
    sortBy,
    sources,
    boards: tasks.length,
    autoDetectedDomains: detectedBoards.length,
    extractTechStack,
    fetchDescForScan,
    techStackFilter,
    minBuyingIntentScore,
    keywords: mergedKeywords,
    remoteOnly: filters.remoteOnly,
    hasSalaryOnly: filters.hasSalaryOnly,
    postedWithinDays: filters.postedWithinDays,
    onlyNewJobs,
    maxItems,
});

const perBoardCap = Math.max(25, Math.min(150, Math.ceil((maxItems * 2) / Math.max(1, tasks.length))));
const concurrency = fetchDescForScan
    ? 3
    : (tasks.length > 150 ? 10 : (tasks.length > 25 ? 7 : 6));
const perBoardRetain = sortBy === 'newest'
    ? Math.min(maxItems, 200)
    : Math.min(maxItems, Math.max(8, Math.ceil((maxItems * 2) / Math.max(1, tasks.length)) + 8));

let totalMatched = 0;
let skippedAlreadySeen = 0;
const newlyObservedKeys = [];

const results = await mapWithConcurrency(tasks, concurrency, async ({ ats, slug }) => {
    const workdaySearch = ats === 'workday' && mergedKeywords.length === 1 ? mergedKeywords[0] : '';
    const res = await fetchAtsBoard(ats, slug, {
        includeDescription: fetchDescForScan,
        maxPerCompany: perBoardCap,
        searchText: workdaySearch,
    });
    if (!res.ok) {
        logWarn(`Skipped ${ats}:${slug}`, { error: res.error, status: res.status });
        return { ats, ok: false, jobs: [], companySignal: null };
    }

    // Enrich all board jobs with roleCategory + detectedTechStack before discarding bulky JD text
    for (const j of res.jobs) {
        j.roleCategory = classifyRoleFunction(j.title, j.department, j.team);
        if (extractTechStack) {
            const scanText = `${j.title || ''} ${j.department || ''} ${j.team || ''} ${j.descriptionText || ''}`;
            j.detectedTechStack = detectTechStack(scanText);
        } else {
            j.detectedTechStack = [];
        }
        if (!includeDescription) {
            j.descriptionText = null;
        }
    }

    const companySignal = res.jobs.length > 0
        ? computeCompanySignal({
            ats,
            slug,
            companyName: res.jobs[0]?.companyName || slug,
            jobs: res.jobs,
        })
        : null;

    let matched = [];
    for (const j of res.jobs) {
        if (!matchesFilters(j, filters)) continue;
        if (techStackFilter.length > 0 && outputMode === 'jobs') {
            const jobTechLow = new Set((j.detectedTechStack || []).map((t) => t.toLowerCase()));
            const techOk = techStackFilter.some((wanted) => jobTechLow.has(wanted));
            if (!techOk) continue;
        }
        if (minBuyingIntentScore > 0 && (companySignal?.buyingIntentScore || 0) < minBuyingIntentScore) {
            continue;
        }
        totalMatched++;
        if (onlyNewJobs) {
            const key = `${j.ats}:${j.companySlug}:${j.jobId}`;
            if (prevSeenSet.has(key)) {
                skippedAlreadySeen++;
                continue;
            }
            newlyObservedKeys.push(key);
        }
        if (companySignal) {
            j.companyBuyingIntentScore = companySignal.buyingIntentScore;
            j.companyBuyingIntentTier = companySignal.buyingIntentTier;
            j.companyTechStack = companySignal.detectedTechStack;
            j.companyHiringSignal = companySignal.hiringSignalSummary;
        }
        matched.push(j);
    }

    if (sortBy === 'newest' && matched.length > 1) {
        matched.sort((a, b) => (Date.parse(b.publishedAt || '') || 0) - (Date.parse(a.publishedAt || '') || 0));
    }
    if (matched.length > perBoardRetain) {
        matched = matched.slice(0, perBoardRetain);
    }
    return { ats, ok: true, jobs: matched, companySignal };
});

const out = [];
const allCompanySignals = results
    .filter((r) => r.ok && r.companySignal)
    .map((r) => ({ signal: r.companySignal, matchedCount: r.jobs.length }))
    .sort((a, b) =>
        b.signal.buyingIntentScore - a.signal.buyingIntentScore ||
        b.signal.recentRoles14d - a.signal.recentRoles14d ||
        b.signal.openRoles - a.signal.openRoles
    );

if (outputMode === 'companies') {
    const seenCompanies = new Set();
    for (const { signal, matchedCount } of allCompanySignals) {
        const key = `${signal.ats}:${signal.companySlug.toLowerCase()}`;
        if (seenCompanies.has(key)) continue;
        if (hasActiveJobFilters && matchedCount === 0) continue;
        if (minBuyingIntentScore > 0 && signal.buyingIntentScore < minBuyingIntentScore) continue;
        if (techStackFilter.length > 0) {
            const compTechLow = new Set((signal.detectedTechStack || []).map((t) => t.toLowerCase()));
            const techOk = techStackFilter.some((wanted) => compTechLow.has(wanted));
            if (!techOk) continue;
        }
        seenCompanies.add(key);
        out.push(signal);
        if (out.length >= maxItems) break;
    }
} else {
    const seen = new Set();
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
}

for (let i = 0; i < out.length; i += 50) {
    await pushItems(out.slice(i, i + 50));
}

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
for (const item of out) byAts[item.ats] = (byAts[item.ats] || 0) + 1;

const topHighIntentCompanies = allCompanySignals.slice(0, 10).map(({ signal }) => ({
    companyName: signal.companyName,
    ats: signal.ats,
    buyingIntentScore: signal.buyingIntentScore,
    openRoles: signal.openRoles,
    recentRoles14d: signal.recentRoles14d,
    salesRoles: signal.salesRoles,
    aiRoles: signal.aiRoles,
    detectedTechStack: signal.detectedTechStack.slice(0, 10),
    hiringSignalSummary: signal.hiringSignalSummary,
}));

const summary = {
    version: '3.0',
    outputMode,
    companyPreset: activePreset,
    sortBy,
    sources,
    boardsRequested: tasks.length,
    boardsSucceeded: results.filter((r) => r.ok).length,
    autoDetectedDomains: detectedBoards,
    undetectedDomains: failedDomains,
    extractTechStack,
    techStackFilter,
    minBuyingIntentScore,
    onlyNewJobs,
    stateStoreName: onlyNewJobs ? stateStoreName : null,
    skippedAlreadySeen: onlyNewJobs ? skippedAlreadySeen : 0,
    totalStoredSeenIds: onlyNewJobs ? totalStoredSeenIds : 0,
    totalMatched,
    totalReturned: out.length,
    byAts,
    topHighIntentCompanies,
    finishedAt: new Date().toISOString(),
};
await setSummary('OUTPUT', summary);

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const items = getLocalItems();
    const peakMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
    console.log('__TEST_RESULT__:' + JSON.stringify({
        outputMode,
        count: items.length,
        totalMatched,
        skippedAlreadySeen,
        boardsSucceeded: summary.boardsSucceeded,
        autoDetected: detectedBoards.length,
        peakMb,
        atsList: Object.keys(byAts).sort(),
        topCompany: topHighIntentCompanies[0] || null,
        sample: items[0] || null,
    }));
}

await exitRuntime(
    `Done (${outputMode}): returned ${out.length}/${outputMode === 'companies' ? allCompanySignals.length : totalMatched} ${outputMode === 'companies' ? 'company buying signals' : 'jobs'}${onlyNewJobs ? ` (onlyNewJobs, skipped ${skippedAlreadySeen} seen)` : ''} across ${summary.boardsSucceeded}/${summary.boardsRequested} boards (${Object.keys(byAts).join(', ') || 'none'}).`
);
