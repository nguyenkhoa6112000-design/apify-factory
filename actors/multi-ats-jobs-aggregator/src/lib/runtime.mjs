/**
 * Lightweight Apify SDK wrapper.
 * - On Apify Cloud (or when `apify` is installed): uses official `apify` SDK.
 * - During local zero-install smoke tests: falls back to an in-memory mock that
 *   records pushed items and respects maxItems / logging cleanly.
 */
let sdkActor = null;
let localMode = false;
let localInput = {};
let localItems = [];

export async function initRuntime(fallbackInput = null) {
    if (process.env.APIFY_LOCAL_TEST === '1') {
        localMode = true;
        localItems = [];
        localInput = fallbackInput ?? (process.env.APIFY_TEST_INPUT ? JSON.parse(process.env.APIFY_TEST_INPUT) : {});
        return { localMode: true };
    }
    try {
        const mod = await import('apify');
        sdkActor = mod.Actor;
        await sdkActor.init();
        return { localMode: false };
    } catch {
        localMode = true;
        localItems = [];
        localInput = fallbackInput ?? (process.env.APIFY_TEST_INPUT ? JSON.parse(process.env.APIFY_TEST_INPUT) : {});
        return { localMode: true };
    }
}

export async function getInput() {
    if (!localMode && sdkActor) {
        return (await sdkActor.getInput()) ?? {};
    }
    return localInput;
}

export async function pushItems(items) {
    if (!items || items.length === 0) return;
    if (!localMode && sdkActor) {
        await sdkActor.pushData(items);
        return;
    }
    localItems.push(...items);
}

export async function setSummary(key, value) {
    if (!localMode && sdkActor) {
        await sdkActor.setValue(key, value);
        return;
    }
    // Stored only in memory during local test
}

export function logInfo(msg, extra) {
    if (extra !== undefined) {
        console.log(`[INFO] ${msg}`, JSON.stringify(extra));
    } else {
        console.log(`[INFO] ${msg}`);
    }
}

export function logWarn(msg, extra) {
    if (extra !== undefined) {
        console.warn(`[WARN] ${msg}`, JSON.stringify(extra));
    } else {
        console.warn(`[WARN] ${msg}`);
    }
}

export function getLocalItems() {
    return localItems;
}

export async function exitRuntime(statusMessage) {
    if (!localMode && sdkActor) {
        await sdkActor.exit(statusMessage ? { statusMessage } : undefined);
        return;
    }
    if (statusMessage) logInfo(statusMessage);
}
