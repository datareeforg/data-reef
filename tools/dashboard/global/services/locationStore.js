/**
 * services/locationStore.js
 *
 * Lightweight browser-side location data persistence.
 * Stores per-location metric snapshots and metadata in localStorage.
 *
 * Shape:
 * {
 *   location: string,
 *   metrics: array,
 *   lastFetched: ISO string,
 *   xlsxLastUpdated?: ISO string
 * }
 */

import { safeStringify } from '../utils.js';

const KEY_PREFIX = 'datareef-location-';

/**
 * Build the storage key for a location.
 */
function keyForLocation(location) {
    return `${KEY_PREFIX}${(location || '').toLowerCase().replace(/\s+/g, '_')}`;
}

/**
 * Save metrics for a location.
 * @param {string} location
 * @param {Array} metrics
 */
export async function saveLocationData(location, metrics = []) {
    if (typeof localStorage === 'undefined') return;
    const payload = {
        location,
        metrics,
        lastFetched: new Date().toISOString()
    };
    try {
        localStorage.setItem(keyForLocation(location), safeStringify(payload));
    } catch (err) {
        console.warn('saveLocationData failed', err);
    }
}

/**
 * Get stored record for a location (or null).
 * @param {string} location
 * @returns {Promise<{location:string,metrics:Array,lastFetched:string,xlsxLastUpdated?:string}|null>}
 */
export async function getLocationData(location) {
    if (typeof localStorage === 'undefined') return null;
    try {
        const raw = localStorage.getItem(keyForLocation(location));
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (err) {
        console.warn('getLocationData failed', err);
        return null;
    }
}

/**
 * Set XLSX last-updated timestamp for a location without touching metrics.
 */
export async function touchLocationXLSX(location) {
    if (typeof localStorage === 'undefined') return;
    try {
        const key = keyForLocation(location);
        const raw = localStorage.getItem(key);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        parsed.xlsxLastUpdated = new Date().toISOString();
        localStorage.setItem(key, safeStringify(parsed));
    } catch (err) {
        console.warn('touchLocationXLSX failed', err);
    }
}

/**
 * Return all stored locations and their data.
 */
export async function getAllLocationData() {
    if (typeof localStorage === 'undefined') return [];
    const results = [];
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (!key || !key.startsWith(KEY_PREFIX)) continue;
            const raw = localStorage.getItem(key);
            if (!raw) continue;
            try {
                const parsed = JSON.parse(raw);
                results.push(parsed);
            } catch {
                /* ignore corrupt entry */
            }
        }
    } catch (err) {
        console.warn('getAllLocationData failed', err);
    }
    return results;
}