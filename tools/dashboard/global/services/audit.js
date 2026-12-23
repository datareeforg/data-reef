/**
 * services/audit.js
 *
 * Audit & provenance helpers for metrics and reports.
 * Uses Firestore plus cryptographic hashes and Merkle roots.
 */

import admin from 'firebase-admin';
import { Collections } from './firestore.js';
import { sha256Hex } from './hash.js';
import { merkleRoot } from './merkle.js';

const db = admin.firestore();

/**
 * Create a versioned audit entry for a metric.
 */
export async function writeMetricAudit({
    metricId,
    country,
    indicator,
    year,
    payload,
    action = 'metric_update',
    previousRootHash = null
}) {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const hash = sha256Hex({ metricId, payload });
    const merkle = merkleRoot([hash, previousRootHash].filter(Boolean));
    const rootHash = sha256Hex({ metricId, merkle, ts: new Date().toISOString() });

    const doc = {
        metricId,
        country: country || null,
        indicator: indicator || null,
        year: year || null,
        action,
        payload,
        hash,
        merkleRoot: merkle,
        rootHash,
        createdAt: timestamp
    };

    const ref = await db.collection(Collections.AUDIT_LOGS).add(doc);
    return { id: ref.id, ...doc };
}

/**
 * Convenience helper to build a deep-linkable audit URL.
 * Caller can use this to construct UI links like /audit/:id
 */
export function buildAuditDeepLink(baseUrl, auditId) {
    const url = new URL(baseUrl);
    url.searchParams.set('view', 'audit');
    url.searchParams.set('auditId', auditId);
    return url.toString();
}