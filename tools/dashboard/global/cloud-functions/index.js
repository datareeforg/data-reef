/**
 * cloud-functions/index.js
 *
 * Firebase Cloud Functions (Node) entrypoints:
 * - /generateReport -> renders a URL (authenticated) and saves PDF to Storage using pdfGenerator
 * - /ingestMetric -> server-side ingestion endpoint that calls World Bank/UN connectors and runs verification pipeline
 *
 * NOTE: This file is a template; deploy with Firebase Functions v3+ and ensure puppeteer/chrome binary is available.
 */

import functions from 'firebase-functions';
import express from 'express';
import cors from 'cors';
import admin from 'firebase-admin';
import { renderPdfFromUrl } from '../services/pdfGenerator.js';
import { persistVerifiedMetric } from '../services/firestore.js';
import { requireApiKey } from '../services/security.js';
import { verifyMetric } from '../services/verification.js';

admin.initializeApp();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// Generate PDF report from a publicly accessible route (secured via API key)
app.post('/generateReport', requireApiKey, async (req, res) => {
    try {
        const { url, reportId, metadata } = req.body;
        if (!url) return res.status(400).json({ error: 'url required' });
        const pdfBuffer = await renderPdfFromUrl(url, { format: 'A4' });
        // store in firestore/storage
        const { storeReport } = await import('../services/firestore.js');
        const result = await storeReport({ reportId: reportId || `report-${Date.now()}`, metadata: metadata || {}, pdfBuffer });
        return res.json({ success: true, ...result });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: String(err) });
    }
});

// Ingest metric (server-side) - orchestrates multi-source fetch and verification
app.post('/ingestMetric', requireApiKey, async (req, res) => {
    try {
        const { country, indicator, year } = req.body;
        // Call connectors (example)
        const { fetchWorldBankIndicator } = await import('../services/api/worldBank.js');
        const { fetchUnStatIndicator } = await import('../services/api/unStat.js');
        const wb = await fetchWorldBankIndicator(country, indicator, year, year);
        const un = await fetchUnStatIndicator(country, indicator, year, year);
        // plus any other provider (e.g., government API) - omitted here
        const records = [...(wb || []), ...(un || [])];
        const verification = verifyMetric({ metricId: `${country}-${indicator}-${year}`, records, sourceReputations: { 'World Bank': 0.98, 'UN STAT': 0.95 } });
        // persist canonical metric + audit
        const metricDoc = {
            id: `${country}-${indicator}-${year}`,
            country,
            indicator,
            year,
            canonicalValue: verification.canonical.value,
            confidenceScore: verification.confidenceScore,
            scoreNumeric: verification.scoreNumeric,
            agreementPct: verification.agreementPct,
            merkleRoot: verification.merkleRoot,
            rootHash: verification.rootHash,
            sources: records,
            verification,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };
        await persistVerifiedMetric(metricDoc);
        res.json({ success: true, verification });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: String(err) });
    }
});

export const api = functions.runWith({ memory: '1GB', timeoutSeconds: 120 }).https.onRequest(app);