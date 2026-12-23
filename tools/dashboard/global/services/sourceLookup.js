/**
 * services/sourceLookup.js
 *
 * Missing-source auto-lookup engine.
 * Detects incomplete metric records and proposes additional authoritative sources.
 *
 * NOTE: This module is designed for server-side execution (Cloud Functions / Node).
 */

import { sha256Hex } from './hash.js';

/**
 * Determine if a metric is missing sources or key provenance fields.
 */
export function detectMissingSources(metric) {
    const missing = [];
    if (!metric.sources || !Array.isArray(metric.sources) || metric.sources.length < 1) {
        missing.push('sources');
    }
    if (!metric.directUrl && !metric.source) {
        missing.push('primary_source');
    }
    if (!metric.evidenceQuote) {
        missing.push('evidenceQuote');
    }
    return missing;
}

/**
 * Discover additional sources for a metric using a pluggable strategy.
 * In production, this should:
 *  - Call official APIs (World Bank, UN STAT, government portals)
 *  - Optionally delegate to an LLM-backed research worker via a secure proxy
 */
export async function discoverMissingSources(metric, opts = {}) {
    const missing = detectMissingSources(metric);
    const candidates = [];

    // Placeholder strategy: record intent and provide empty candidate list for now.
    // A Cloud Function can call this and then use background jobs + LLM to populate candidates.
    const lookupContext = {
        metricId: metric.id,
        title: metric.title,
        country: metric.country || metric.location || 'unknown',
        category: metric.category,
        missing,
        requestedAt: new Date().toISOString()
    };

    const lookupId = sha256Hex(lookupContext);

    return {
        lookupId,
        missingFields: missing,
        candidates,
        context: lookupContext
    };
}