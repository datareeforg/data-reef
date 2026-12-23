/**
 * services/verification.js
 *
 * Multi-source verification pipeline for a single metric.
 * - Accepts an array of source records [{source, value, year, raw, retrieved_at}]
 * - Computes variance, agreement %, and a composite confidence score
 * - Produces an audit entry including SHA-256 hashes and Merkle root for the snapshot
 *
 * NOTE: This module is intended for server-side execution (Cloud Function or Node service).
 */

import { sha256Hex } from './hash.js';
import { merkleRoot } from './merkle.js';

// Compute variance and agreement
export function computeAgreement(records = []) {
    // Extract numeric values
    const vals = records.map(r => (typeof r.value === 'string' ? parseFloat(r.value.replace(/,/g, '')) : r.value)).filter(v => Number.isFinite(v));
    if (vals.length === 0) return { variance: null, agreementPct: 0, mean: null };
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / vals.length;
    // agreement pct: percent within 10% of median
    const median = vals.slice().sort((a,b)=>a-b)[Math.floor(vals.length/2)];
    const within10 = vals.filter(v => Math.abs(v - median) / (median || 1) <= 0.10);
    const agreementPct = Math.round((within10.length / vals.length) * 100);
    return { variance, agreementPct, mean };
}

/**
 * verifyMetric
 * inputs:
 *   metricId: string
 *   records: [{ source, value, year, raw }]
 *   sourceReputations: { 'World Bank': 0.95, 'UN STAT': 0.9, 'Guam EPA': 0.7 } // 0..1
 *
 * returns:
 *  {
 *    metricId,
 *    canonical: { value, year, source },
 *    confidenceScore: 'High'|'Medium'|'Low',
 *    scoreNumeric: 0..1,
 *    agreementPct,
 *    variance,
 *    merkleRoot,
 *    rootHash,
 *    hashes: [{source, hash}],
 *    timestamp
 *  }
 */
export function verifyMetric({ metricId, records = [], sourceReputations = {} } = {}) {
    const timestamp = new Date().toISOString();
    // basic sanitation
    const normalized = records.map(r => ({ ...r, numeric: typeof r.value === 'string' ? parseFloat(r.value.replace(/,/g, '')) : r.value }));
    const { variance, agreementPct, mean } = computeAgreement(normalized);

    // choose canonical value as median-agreed value or mean if agreement high
    const vals = normalized.filter(r => Number.isFinite(r.numeric)).map(r => r.numeric);
    const canonicalValue = (() => {
        if (vals.length === 0) return null;
        if (agreementPct >= 60) {
            // choose median
            const sorted = vals.slice().sort((a,b)=>a-b);
            return sorted[Math.floor(sorted.length/2)];
        }
        return mean;
    })();

    // compute numeric score: sourceAgreement (agreementPct/100) weighted 0.6 plus average reputation weighted 0.4
    const sourceAgreement = (agreementPct / 100);
    const reputations = normalized.map(r => sourceReputations[r.source] || 0.5);
    const avgReputation = reputations.length ? reputations.reduce((a,b)=>a+b,0)/reputations.length : 0.5;
    const scoreNumeric = Math.min(1, (sourceAgreement * 0.6) + (avgReputation * 0.4));

    let confidenceScore = 'Low';
    if (scoreNumeric >= 0.8) confidenceScore = 'High';
    else if (scoreNumeric >= 0.5) confidenceScore = 'Medium';

    // Hash each record and merkle root
    const hashes = normalized.map(r => ({ source: r.source, hash: sha256Hex({ source: r.source, value: r.value, year: r.year, raw: r.raw || null }) }));
    const merkle = merkleRoot(hashes.map(h => h.hash));
    const rootHash = sha256Hex({ metricId, merkle, timestamp });

    return {
        metricId,
        canonical: {
            value: canonicalValue,
            year: normalized[0]?.year || null,
            source: 'aggregated'
        },
        confidenceScore,
        scoreNumeric,
        agreementPct,
        variance,
        merkleRoot: merkle,
        rootHash,
        hashes,
        timestamp
    };
}