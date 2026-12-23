/**
 * services/researchQueue.js
 *
 * Research job queue for missing / low-confidence metrics.
 * Backed by Firestore; intended for background workers / Cloud Functions.
 */

import admin from 'firebase-admin';

const db = admin.firestore();
const COLLECTION = 'research_queue';

export const ResearchStatus = {
    PENDING: 'pending',
    IN_PROGRESS: 'in_progress',
    VERIFIED: 'verified',
    FLAGGED: 'flagged',
    FAILED: 'failed'
};

/**
 * Enqueue a research job.
 */
export async function enqueueResearchJob({ metricId, country, title, reason, payload = {} }) {
    const doc = {
        metricId,
        country,
        title,
        reason,
        payload,
        status: ResearchStatus.PENDING,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    const ref = await db.collection(COLLECTION).add(doc);
    return { id: ref.id, ...doc };
}

/**
 * Claim the next pending job for processing.
 */
export async function claimNextJob(workerId) {
    const snap = await db
        .collection(COLLECTION)
        .where('status', '==', ResearchStatus.PENDING)
        .orderBy('createdAt', 'asc')
        .limit(1)
        .get();

    if (snap.empty) return null;

    const doc = snap.docs[0];
    await doc.ref.update({
        status: ResearchStatus.IN_PROGRESS,
        workerId: workerId || null,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { id: doc.id, ...doc.data() };
}

/**
 * Update job status (VERIFIED, FLAGGED, FAILED).
 */
export async function updateJobStatus(jobId, status, result = null) {
    await db.collection(COLLECTION).doc(jobId).update({
        status,
        result,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
}