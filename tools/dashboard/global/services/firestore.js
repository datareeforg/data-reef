/**
 * services/firestore.js
 *
 * Firestore helper utilities for metrics, audit_logs, reports, and users collections.
 * For server-side use (Cloud Functions or Node.js admin SDK). Client-side should use firebase/firestore client libs.
 */

import admin from 'firebase-admin';

if (!admin.apps.length) {
    const projectId = process.env.GCP_PROJECT || process.env.GCLOUD_PROJECT;
    admin.initializeApp({
        credential: admin.credential.applicationDefault && admin.credential.applicationDefault(),
        projectId
    });
}

const db = admin.firestore();

export const Collections = {
    METRICS: 'metrics',
    AUDIT_LOGS: 'audit_logs',
    REPORTS: 'reports',
    USERS: 'users'
};

/**
 * persistVerifiedMetric
 * Saves canonical metric + verification into metrics collection and writes an audit log record.
 */
export async function persistVerifiedMetric(metricDoc) {
    const id = metricDoc.id || `${metricDoc.country || 'unknown'}-${metricDoc.indicator || metricDoc.metricId}-${metricDoc.year || Date.now()}`;
    const ref = db.collection(Collections.METRICS).doc(id);
    await ref.set(metricDoc, { merge: true });

    // Write audit log
    await db.collection(Collections.AUDIT_LOGS).add({
        metricRef: ref.path,
        metricId: id,
        action: 'verified_metric_upsert',
        payload: metricDoc,
        timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    return ref.path;
}

/**
 * storeReport
 */
export async function storeReport({ reportId, metadata = {}, pdfBuffer, storagePath }) {
    // upload to Cloud Storage
    const bucket = admin.storage().bucket();
    const dest = storagePath || `reports/${reportId}.pdf`;
    const file = bucket.file(dest);
    await file.save(pdfBuffer, { contentType: 'application/pdf', resumable: false });
    const [url] = await file.getSignedUrl({ action: 'read', expires: Date.now() + (7 * 24 * 60 * 60 * 1000) }); // 7 days
    // Save metadata
    await db.collection(Collections.REPORTS).doc(reportId).set({ ...metadata, storagePath: dest, url, createdAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    return { storagePath: dest, url };
}