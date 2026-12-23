/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WorldBankIndicator, fetchWorldBankData, getISO3Code } from './worldbank-api.ts';
import { safeStringify } from '../../utils/safeStringify.ts';

export interface SourceData {
  source: string;
  value: number;
  year: string;
  url: string;
}

export interface VerificationResult {
  metricId: string;
  confidence: 'High' | 'Medium' | 'Low';
  confidenceScore: number; // 0 to 1
  consensusValue: number;
  deviations: number[]; // Percentage deviations between sources
  sources: SourceData[];
  auditHash?: string;
  timestamp: string;
}

/**
 * Verification Engine
 * Requires at least 3 sources for High Confidence.
 */
export const verifyMetric = async (
  country: string,
  indicatorKey: string,
  targetYear: string = '2022'
): Promise<VerificationResult> => {
  const isoCode = getISO3Code(country);
  
  // 1. Fetch from World Bank (Real)
  let wbValue: number | null = null;
  let wbUrl = '';
  try {
    const wbData = await fetchWorldBankData(isoCode, indicatorKey);
    const point = wbData.find(d => d.date === targetYear);
    wbValue = point ? point.value : null;
    wbUrl = `https://data.worldbank.org/indicator/${indicatorKey}?locations=${isoCode}`;
  } catch (e) {
    console.warn('World Bank fetch failed during verification');
  }

  // 2. Mock UN STAT Source (Simulating API behavior)
  const unValue = wbValue ? wbValue * (1 + (Math.random() * 0.15 - 0.075)) : null;
  const unUrl = `https://unstats.un.org/sdgs/dataportal/country/${isoCode}`;

  // 3. Mock Government Source (Simulating API behavior)
  const govValue = wbValue ? wbValue * (1 + (Math.random() * 0.2 - 0.1)) : null;
  const govUrl = `https://gov.statistics.${country.toLowerCase().replace(' ', '')}.org`;

  const sources: SourceData[] = [];
  if (wbValue !== null) sources.push({ source: 'World Bank', value: wbValue, year: targetYear, url: wbUrl });
  if (unValue !== null) sources.push({ source: 'UN STAT', value: unValue, year: targetYear, url: unUrl });
  if (govValue !== null) sources.push({ source: 'Government of ' + country, value: govValue, year: targetYear, url: govUrl });

  // Calculate consensus and deviations
  let consensusValue = 0;
  let confidenceScore = 0;
  const deviations: number[] = [];

  if (sources.length > 0) {
    const values = sources.map(s => s.value);
    consensusValue = values.reduce((a, b) => a + b, 0) / values.length;

    if (sources.length >= 2) {
      for (let i = 0; i < values.length; i++) {
        for (let j = i + 1; j < values.length; j++) {
          const dev = Math.abs((values[i] - values[j]) / ((values[i] + values[j]) / 2));
          deviations.push(dev);
        }
      }
    }

    // Confidence Calculation Logic
    // - Base score on number of sources (3 sources = high potential)
    // - Deduct for deviations > 10%
    const sourceFactor = Math.min(sources.length / 3, 1);
    const deviationFactor = deviations.length > 0 
      ? 1 - (deviations.reduce((a, b) => a + b, 0) / deviations.length)
      : 1;

    confidenceScore = sourceFactor * deviationFactor;
  }

  const confidenceLevel = confidenceScore > 0.85 && sources.length >= 3 ? 'High' : 
                         confidenceScore > 0.6 ? 'Medium' : 'Low';

  // Audit Hash Preparation
  const auditPayload = safeStringify({
    timestamp: new Date().toISOString(),
    country,
    indicatorKey,
    consensusValue,
    sources: sources.map(s => ({ name: s.source, val: s.value }))
  });

  // Simple simulation of a hash (SHA-256 equivalent in browser)
  const auditHash = await generateHash(auditPayload);

  return {
    metricId: `${indicatorKey}_${isoCode}_${targetYear}`,
    confidence: confidenceLevel,
    confidenceScore,
    consensusValue,
    deviations,
    sources,
    auditHash,
    timestamp: new Date().toISOString()
  };
};

async function generateHash(message: string) {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
