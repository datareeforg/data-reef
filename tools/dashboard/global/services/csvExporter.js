/**
 * services/csvExporter.js
 *
 * Server-side CSV export with provenance metadata and SHA-256 hash.
 */

import { sha256Hex } from './hash.js';
import { safeStringify } from './utils.js';

/**
 * Build a signed CSV export from rows.
 *
 * Returns:
 *  {
 *    csv: string,
 *    metadata: { exported_at, row_count, source_count, confidence_score, hash }
 *  }
 */
export function buildSignedCsv(rows = []) {
    if (!rows || !rows.length) {
        return { csv: '', metadata: null };
    }

    const keys = Object.keys(rows[0]);

    const csvRows = rows.map(row => keys.map(k => {
        let v = row[k];
        if (v === null || v === undefined) {
            v = '';
        } else if (typeof v === 'object') {
            v = safeStringify(v);
        } else {
            v = String(v);
        }
        v = v.replace(/"/g, '""');
        return `"${v}"`;
    }).join(','));

    const csvCore = [keys.join(','), ...csvRows].join('\n');

    const exported_at = new Date().toISOString();
    const distinctSources = new Set(rows.map(r => r.source).filter(Boolean));
    const source_count = distinctSources.size;

    const scoreMap = { High: 1.0, Medium: 0.7, Low: 0.4 };
    const scores = rows
        .map(r => scoreMap[r.confidenceScore] ?? null)
        .filter(v => typeof v === 'number');
    const confidence_score = scores.length
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : null;

    const hash = sha256Hex(csvCore);

    const metadata = {
        exported_at,
        row_count: rows.length,
        source_count,
        confidence_score,
        hash
    };

    // Prepend metadata as a commented JSON header line to keep CSV tools compatible.
    const csv = `# metadata: ${safeStringify(metadata)}\n${csvCore}`;

    return { csv, metadata };
}