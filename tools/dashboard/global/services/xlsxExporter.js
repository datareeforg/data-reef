/**
 * services/xlsxExporter.js
 *
 * XLSX export helpers using the 'xlsx' library.
 * - updateLocationXLSX(location, metrics): one sheet per location
 * - exportAllLocationsXLSX(allLocationRecords): workbook with one sheet per location
 */

import * as XLSX from 'xlsx';
import { touchLocationXLSX } from './locationStore.js';

/**
 * Normalize metrics into a flat row shape for spreadsheets.
 */
function metricsToRows(metrics = []) {
    return metrics.map(m => ({
        id: m.id,
        title: m.title,
        category: m.category,
        verifiedValue: m.verifiedValue,
        unit: m.unit,
        year: m.year,
        status: m.status,
        confidenceScore: m.confidenceScore,
        source: m.source,
        sdg: m.sdg,
        explanation: m.explanation,
        reason: m.reason
    }));
}

/**
 * Create or update a single-location XLSX file and trigger browser download.
 */
export async function updateLocationXLSX(location, metrics = []) {
    if (!metrics || !metrics.length) {
        alert('No metrics available to export for this location.');
        return;
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(metricsToRows(metrics));
    const sheetName = (location || 'Location').substring(0, 31); // Excel sheet name limit
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    const filename = `${(location || 'location').replace(/\s+/g, '_')}_metrics.xlsx`;
    XLSX.writeFile(wb, filename);

    await touchLocationXLSX(location);
}

/**
 * Export an XLSX workbook with one sheet per location.
 * allLocationRecords: [{ location, metrics, lastFetched }]
 */
export async function exportAllLocationsXLSX(allLocationRecords = []) {
    if (!allLocationRecords.length) {
        alert('No cached locations to export yet.');
        return;
    }

    const wb = XLSX.utils.book_new();

    allLocationRecords.forEach(rec => {
        const { location, metrics = [] } = rec;
        if (!metrics.length) return;
        const ws = XLSX.utils.json_to_sheet(metricsToRows(metrics));
        const sheetName = (location || 'Location').substring(0, 31);
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
    });

    const filename = 'datareef_locations.xlsx';
    XLSX.writeFile(wb, filename);
}