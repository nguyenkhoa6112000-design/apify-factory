import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Lightweight Apify SDK wrapper.
 * - On Apify Cloud (or when `apify` is installed): uses official `apify` SDK.
 * - During local zero-install smoke tests: falls back to an in-memory mock (and
 *   optional file-backed KV store when APIFY_LOCAL_KV_DIR is set) that records
 *   pushed items and respects maxItems / logging cleanly.
 */
let sdkActor = null;
let localMode = false;
let localInput = {};
let localItems = [];
const localNamedStores = new Map();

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

function safeStoreFile(storeName, key) {
    const dir = process.env.APIFY_LOCAL_KV_DIR;
    if (!dir) return null;
    const safeStore = String(storeName || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeKey = String(key || 'state').replace(/[^a-zA-Z0-9._-]/g, '_');
    return path.join(dir, `${safeStore}__${safeKey}.json`);
}

export async function getNamedStoreValue(storeName, key) {
    if (!storeName || !key) return null;
    if (!localMode && sdkActor) {
        const store = await sdkActor.openKeyValueStore(storeName);
        return (await store.getValue(key)) ?? null;
    }
    const file = safeStoreFile(storeName, key);
    if (file) {
        try {
            const raw = await fs.readFile(file, 'utf8');
            return JSON.parse(raw);
        } catch {
            return null;
        }
    }
    return localNamedStores.get(`${storeName}:${key}`) ?? null;
}

export async function setNamedStoreValue(storeName, key, value) {
    if (!storeName || !key) return;
    if (!localMode && sdkActor) {
        const store = await sdkActor.openKeyValueStore(storeName);
        await store.setValue(key, value);
        return;
    }
    const file = safeStoreFile(storeName, key);
    if (file) {
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, JSON.stringify(value));
        return;
    }
    localNamedStores.set(`${storeName}:${key}`, value);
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
