/**
 * services/api/worldBank.js
 *
 * World Bank API integration helper.
 * Small, well-typed module that fetches multi-year indicators, normalizes results,
 * includes rate-limit/backoff hooks and returns structured objects matching the platform schema.
 *
 * Usage:
 *   const rows = await fetchWorldBankIndicator('GU', 'EN.ATM.CO2E.PC', 2000, 2024);
 */

const BASE = 'https://api.worldbank.org/v2';

const sleep = ms => new Promise(res => setTimeout(res, ms));

export async function fetchWorldBankIndicator(countryCode, indicator, startYear = 2000, endYear = new Date().getFullYear(), opts = {}) {
    const perPage = 1000;
    const url = `${BASE}/country/${encodeURIComponent(countryCode)}/indicator/${encodeURIComponent(indicator)}?date=${startYear}:${endYear}&format=json&per_page=${perPage}`;
    const maxRetries = opts.retries || 3;
    let attempt = 0;
    while (attempt < maxRetries) {
        try {
            const res = await fetch(url, { method: 'GET' });
            if (!res.ok) {
                if (res.status === 429) throw new Error("Rate limit exceeded");
                throw new Error(`WorldBank responded ${res.status}`);
            }
            const json = await res.json();
            
            // Check for API-level errors
            if (Array.isArray(json) && json[0]?.message) {
                throw new Error(json[0].message[0]?.value || "API Error");
            }

            // World Bank returns [meta, data]
            const data = (json && json[1]) ? json[1] : [];
            // Normalize to schema
            return data
                .filter(d => d.value !== null && d.value !== undefined)
                .map(d => ({
                    country: d.country?.value || countryCode,
                    countryIso: d.country?.id || countryCode,
                    indicator,
                    year: String(d.date),
                    value: d.value,
                    source: 'World Bank',
                    retrieved_at: new Date().toISOString(),
                    raw: d
                }));
        } catch (err) {
            console.error(`Attempt ${attempt + 1} failed for ${indicator}:`, err.message);
            attempt++;
            if (attempt >= maxRetries) {
                console.warn(`All attempts failed for World Bank. Context: ${countryCode}, ${indicator}`);
                throw err;
            }
            await sleep(500 * attempt);
        }
    }
    return [];
}