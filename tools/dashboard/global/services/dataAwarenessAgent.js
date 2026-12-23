/**
 * services/dataAwarenessAgent.js
 *
 * Lightweight client-side awareness agent that monitors cached location data
 * and emits alerts when:
 *  - a cache entry is stale/expired
 *  - new locations are added
 *
 * This is a purely in-browser implementation intended for demos.
 */

import { getAllLocationData } from './locationStore.js';
import { getCacheStatus } from './cacheManager.js';

class AwarenessAgent {
    constructor() {
        this._intervalId = null;
        this._subscribers = new Set();
        this._lastSnapshot = new Map(); // location -> lastFetched
        this._alerts = [];
    }

    _emit() {
        const snapshot = this._alerts.slice();
        this._subscribers.forEach(cb => {
            try {
                cb(snapshot);
            } catch (err) {
                console.warn('awarenessAgent subscriber failed', err);
            }
        });
    }

    _addAlert(alert) {
        // avoid duplicates by id
        if (this._alerts.find(a => a.id === alert.id)) return;
        this._alerts.push(alert);
        this._emit();
    }

    async _scan() {
        const records = await getAllLocationData();
        const now = Date.now();

        // track new or stale entries
        records.forEach(rec => {
            const loc = rec.location || 'Unknown';
            const lastFetched = rec.lastFetched || null;
            const cache = getCacheStatus(lastFetched);
            const prevKey = this._lastSnapshot.get(loc);

            // New location detected
            if (!prevKey) {
                this._addAlert({
                    id: `new-${loc}`,
                    type: 'new-location',
                    message: `New location cached: ${loc}.`,
                    createdAt: now
                });
            }

            // Stale / expired cache
            if (cache.status === 'stale' || cache.status === 'expired') {
                this._addAlert({
                    id: `stale-${loc}`,
                    type: 'stale-cache',
                    message: `${loc} data is ${cache.status}. Consider refreshing metrics.`,
                    createdAt: now
                });
            }

            this._lastSnapshot.set(loc, lastFetched);
        });

        // prune old alerts (> 1 hour)
        this._alerts = this._alerts.filter(a => now - a.createdAt < 60 * 60 * 1000);
        this._emit();
    }

    start(intervalMs = 60000) {
        if (this._intervalId) return;
        this._scan(); // initial
        this._intervalId = setInterval(() => this._scan(), intervalMs);
    }

    stop() {
        if (this._intervalId) {
            clearInterval(this._intervalId);
            this._intervalId = null;
        }
    }

    /**
     * Subscribe to alert list changes.
     * Returns an unsubscribe function.
     */
    subscribe(cb) {
        this._subscribers.add(cb);
        // immediately push current state
        cb(this._alerts.slice());
        return () => {
            this._subscribers.delete(cb);
        };
    }

    /**
     * Clear a specific alert by id.
     */
    clearAlert(id) {
        this._alerts = this._alerts.filter(a => a.id !== id);
        this._emit();
    }
}

export const awarenessAgent = new AwarenessAgent();