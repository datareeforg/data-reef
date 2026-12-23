/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * World Bank API Service
 * Fetches development indicators for sustainability monitoring.
 */

import { setItem, getItem } from './cacheManager.ts';

export interface WorldBankIndicator {
  indicator: { id: string; value: string };
  country: { id: string; value: string };
  countryiso3code: string;
  date: string;
  value: number | null;
  unit: string;
  obs_status: string;
  decimal: number;
}

const INDICATOR_MAP: Record<string, string> = {
  'emissions': 'EN.GHG.CO2.PC.CE.AR5',
  'renewable_energy': 'EG.FEC.RNEW.ZS',
  'gdp_growth': 'NY.GDP.MKTP.KD.ZG',
  'forest_area': 'AG.LND.FRST.ZS',
  'marine_protected': 'ER.MRN.PTMR.ZS',
  'access_to_electricity': 'EG.ELC.ACCS.ZS',
  'ocean_health': 'ER.MRN.PTMR.ZS' // MPAs as proxy for Ocean Health when OH Index isn't available
};

// Rate limiting state
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 500; // 120 req/min = 1 req every 500ms

export const fetchWorldBankData = async (
  countryCode: string, 
  indicatorKey: string,
  startYear: number = 2000,
  endYear: number = 2024
): Promise<WorldBankIndicator[]> => {
  const indicatorCode = INDICATOR_MAP[indicatorKey] || indicatorKey;
  const cacheKey = `wb_${countryCode}_${indicatorCode}_${startYear}_${endYear}`;

  // Attempt Cache First (PWA Requirement)
  try {
    const cached = await getItem(cacheKey);
    if (cached) return cached;
  } catch (e) {
    console.warn('Cache read failed');
  }
  
  // Rate limiting check
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest));
  }
  lastRequestTime = Date.now();

  try {
    const url = `https://api.worldbank.org/v2/country/${countryCode}/indicator/${indicatorCode}?format=json&date=${startYear}:${endYear}&per_page=100`;
    const response = await fetch(url);
    
    if (!response.ok) {
      if (response.status === 429) {
        throw new Error("World Bank API rate limit exceeded. Please try again in a few moments.");
      }
      throw new Error(`World Bank API error: ${response.statusText} (${response.status})`);
    }

    const data = await response.json();
    
    // Check for World Bank application level errors (they often return 200 with error messages in body)
    if (Array.isArray(data) && data[0]?.message) {
      const msg = data[0].message[0]?.value || "Unknown World Bank API error";
      console.warn(`World Bank API message: ${msg}. Falling back to AI estimation...`);
      const aiResult = await estimateIndicatorWithAI(countryCode, indicatorCode, startYear, endYear);
      if (aiResult.length > 0) {
        await setItem(cacheKey, aiResult);
        return aiResult;
      }
    }

    // World Bank API returns [metadata, data]
    let result: WorldBankIndicator[] = [];
    if (Array.isArray(data) && data.length > 1) {
       result = data[1] as WorldBankIndicator[];
    }
    
    // Save to Cache
    if (result.length > 0) {
      await setItem(cacheKey, result);
    }

    // AI Fallback if no result (user requirement)
    if (result.length === 0) {
       console.info(`No data for ${indicatorCode}, falling back to AI estimation...`);
       const aiResult = await estimateIndicatorWithAI(countryCode, indicatorCode, startYear, endYear);
       if (aiResult.length > 0) {
         await setItem(cacheKey, aiResult);
         return aiResult;
       }
    }

    return result;
  } catch (error: any) {
    console.error(`World Bank fetch failed: ${error.message}`);
    // Notify user via console (or toast if we had a toast system)
    if (typeof window !== 'undefined') {
      console.warn(`[Data Fetch] ${error.message}. Attempting AI-powered research fallback...`);
    }
    return estimateIndicatorWithAI(countryCode, indicatorCode, startYear, endYear);
  }
};

/**
 * AI Fallback: Estimate indicators when World Bank is missing data
 */
async function estimateIndicatorWithAI(country: string, indicator: string, start: number, end: number): Promise<WorldBankIndicator[]> {
  try {
    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: "gemini-3.5-flash",
        contents: `Estimate values for indicator ${indicator} in ${country} from ${start} to ${end}. Give me a series of 5 data points with year and estimated value as a JSON array of objects with 'date' and 'value' keys.`,
        config: {
          responseMimeType: "application/json"
        }
      })
    });

    if (!res.ok) throw new Error("AI estimation request failed");
    const data = await res.json();
    const estimates = JSON.parse(data.text);
    return estimates.map((e: any) => ({
      date: e.date,
      value: e.value,
      indicator: { id: indicator, value: 'AI Estimate' },
      country: { id: country, value: country },
      countryiso3code: country,
      unit: '',
      obs_status: 'E', // Estimated
      decimal: 1
    }));
  } catch (e) {
    console.error('AI Estimation failed:', e);
    return [];
  }
}

/**
 * Maps country name to ISO3 code (Simulated for common SIDS)
 */
export const getISO3Code = (country: string): string => {
  const mapping: Record<string, string> = {
    'Guam': 'GUM',
    'Fiji': 'FJI',
    'Maldives': 'MDV',
    'Mauritius': 'MUS',
    'Seychelles': 'SYC',
    'Samoa': 'WSM',
    'Tonga': 'TON',
    'Vanuatu': 'VUT',
    'Cape Verde': 'CPV',
    'Comoros': 'COM',
    'Grenada': 'GRD',
    'Jamaica': 'JAM',
    'Saint Lucia': 'LCA',
    'Solomon Islands': 'SLB',
    'Timor-Leste': 'TLS'
  };
  return mapping[country] || country.substring(0, 3).toUpperCase();
};
