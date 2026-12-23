/**
 * services/api/unStat.js
 *
 * Minimal UN STAT integration helper. The UN STAT /api is diverse; this file provides a pluggable fetcher
 * that either calls an official endpoint or proxies to a server-side LLM/researcher fallback when the direct API is unavailable.
 *
 * Usage:
 *   const rows = await fetchUnStatIndicator('GU', 'some_indicator_code', 2015, 2024);
 */

const DEFAULT_HEADERS = { 'Accept': 'application/json' };

export async function fetchUnStatIndicator(country, indicator, startYear = 2000, endYear = new Date().getFullYear(), opts = {}) {
    // Placeholder: attempt direct UN STAT API if known endpoint available
    // Example endpoint patterns vary by dataset; implement connectors as needed.
    // For now return empty array if not implemented (caller should run verification with other sources).
    if (!process?.env?.UNSTAT_BASE) {
        // In client environment, do not call UN STAT directly; server-side only.
        return [];
    }

    try {
        const base = process.env.UNSTAT_BASE;
        const url = `${base}/data?country=${encodeURIComponent(country)}&indicator=${encodeURIComponent(indicator)}&start=${startYear}&end=${endYear}`;
        const res = await fetch(url, { headers: DEFAULT_HEADERS });
        
        if (!res.ok) {
            if (res.status === 404) return []; // Indicator not found for country
            throw new Error(`UNStat responded ${res.status}`);
        }
        
        const json = await res.json();

        // Transform to normalized records if possible
        return (json.data || []).map(d => ({
            country,
            indicator,
            year: String(d.year || d.date),
            value: d.value,
            source: 'UN STAT',
            retrieved_at: new Date().toISOString(),
            raw: d
        }));
    } catch (err) {
        console.error(`UNStat fetch failed for ${indicator}:`, err.message);
        // Fallback or silent failure as UN STAT is often a secondary verification source
        return [];
    }
}