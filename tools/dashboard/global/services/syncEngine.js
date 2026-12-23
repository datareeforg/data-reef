/**
 * services/syncEngine.js
 *
 * Offline-first sync engine conceptual client helpers (browser).
 * Uses IndexedDB (idb) to queue offline metric submissions and attempts to sync when online.
 *
 * This module is intentionally lightweight; production should include exponential backoff, conflict resolution UI hooks, and deduplication.
 */

import { openDB } from 'https://esm.sh/idb@7.1.1';

const DB_NAME = 'datareef-sync';
const STORE_QUEUE = 'outbox';

export async function getDB() {
    return openDB(DB_NAME, 1, {
        upgrade(db) {
            if (!db.objectStoreNames.contains(STORE_QUEUE)) {
                db.createObjectStore(STORE_QUEUE, { keyPath: 'id', autoIncrement: true });
            }
        }
    });
}

export async function enqueueSubmission(payload) {
    const db = await getDB();
    await db.add(STORE_QUEUE, { payload, status: 'pending', createdAt: new Date().toISOString() });
}

export async function getPending() {
    const db = await getDB();
    return db.getAllFromIndex ? db.getAll(STORE_QUEUE) : db.getAll(STORE_QUEUE);
}

export async function flushQueue(syncFn) {
    const pending = await getPending();
    for (const item of pending) {
        try {
            await syncFn(item.payload);
            // remove on success
            const db = await getDB();
            await db.delete(STORE_QUEUE, item.id);
        } catch (err) {
            console.warn('Sync failed for item', item.id, err);
            // keep for retry
        }
    }
}