/**
 * services/cacheManager.js
 *
 * Simple cache freshness utilities for location datasets.
 */

const ONE_HOUR_MS = 60 * 60 * 1000;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;

/**
 * Return true if lastFetched is within the freshness window.
 * Default: 6 hours.
 */
export function isCacheValid(lastFetched, maxAgeMs = 6 * ONE_HOUR_MS) {
    if (!lastFetched) return false;
    const ts = Date.parse(lastFetched);
    if (Number.isNaN(ts)) return false;
    return Date.now() - ts < maxAgeMs;
}

/**
 * Get a human-readable cache status and normalized timestamp.
 * Returns: { status: 'fresh' | 'stale' | 'expired', lastFetched: string }
 */
export function getCacheStatus(lastFetched) {
    if (!lastFetched) {
        return { status: 'expired', lastFetched: 'Never' };
    }
    const ts = Date.parse(lastFetched);
    if (Number.isNaN(ts)) {
        return { status: 'expired', lastFetched: 'Invalid timestamp' };
    }
    const age = Date.now() - ts;
    let status = 'fresh';
    if (age > 3 * ONE_DAY_MS) status = 'expired';
    else if (age > ONE_DAY_MS) status = 'stale';

    return {
        status,
        lastFetched: new Date(ts).toLocaleString()
    };
}