/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { fetchWorldBankData, getISO3Code } from "./worldbank-api.ts";
import { verifyMetric } from "./verification.ts";

export interface NLQueryResponse {
  answer: string;
  country: string;
  indicator: string;
  visualization: 'bar' | 'line' | 'pie' | 'gauge';
  data: any[];
  verification?: any;
}

export const processNLQuery = async (query: string): Promise<NLQueryResponse> => {
  const prompt = `Analyze the following natural language sustainability query: "${query}"
  Map it to:
  1. A country or region (default to "SIDS" or a specific island if mentioned like "Fiji" or "Maldives").
  2. A World Bank indicator key from this list: emissions, renewable_energy, gdp_growth, forest_area, marine_protected, access_to_electricity.
  3. The most appropriate visualization type: bar, line, pie, or gauge.
  4. A brief, data-centric answer summary.
  
  Return the result as a JSON object with keys: country, indicator, visualization, answer.`;

  try {
    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      })
    });

    if (!res.ok) throw new Error("NL Query AI failed");
    const data = await res.json();
    const parsed = JSON.parse(data.text || '{}');
    const isoCode = getISO3Code(parsed.country);
    
    // Fetch real data
    const wbData = await fetchWorldBankData(isoCode, parsed.indicator);
    
    // Sort and format for visualization (last 10 data points)
    const formattedData = wbData
      .filter(d => d.value !== null)
      .sort((a, b) => parseInt(a.date) - parseInt(b.date))
      .slice(-10)
      .map(d => ({
        label: d.date,
        value: d.value,
        unit: d.unit
      }));

    const verification = verifyMetric(parsed.indicator, formattedData);

    return {
      answer: parsed.answer || 'Analysis complete.',
      country: parsed.country || 'Global SIDS',
      indicator: parsed.indicator || 'emissions',
      visualization: parsed.visualization || 'line',
      data: formattedData,
      verification
    };
  } catch (error) {
    console.error("NL Query processing failed:", error);
    return {
      answer: "Unable to process query at this time.",
      country: "Global SIDS",
      indicator: "emissions",
      visualization: "line",
      data: [],
      verification: null
    };
  }
};
