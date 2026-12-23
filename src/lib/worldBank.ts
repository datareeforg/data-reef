import { saveMetric } from './db.ts';

const BASE_URL = 'https://api.worldbank.org/v2';

export interface WBIndicator {
  indicator: { id: string; value: string };
  country: { id: string; value: string };
  value: number | null;
  date: string;
}

// Key Sustainability Indicators
export const WB_INDICATORS = {
  CO2_EMISSIONS: 'EN.GHG.CO2.PC.CE.AR5', // CO2 emissions (metric tons per capita)
  RENEWABLE_ENERGY: 'EG.ELC.RNEW.ZS', // Renewable energy consumption (% of total final energy consumption)
  FOREST_AREA: 'AG.LND.FRST.ZS', // Forest area (% of land area)
  GDP_GROWTH: 'NY.GDP.MKTP.KD.ZG', // GDP growth (annual %)
};

export async function fetchWorldBankData(countryCode: string = 'FJ', indicatorId: string) {
  const url = `${BASE_URL}/country/${countryCode}/indicator/${indicatorId}?format=json&per_page=1`;
  const maxRetries = 2;
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, {
        mode: 'cors',
        cache: 'default', // Using default cache to allow browser-level optimizations
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data && data[1] && data[1][0]) {
        const record = data[1][0] as WBIndicator;
        const metric = {
          id: `wb-${countryCode}-${indicatorId}`,
          source: 'World Bank',
          value: record.value || 0,
          timestamp: Date.now(),
          countryCode,
          indicatorId,
        };
        await saveMetric(metric);
        return metric;
      }
      return null;
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
      }
    }
  }

  console.error(`Error fetching World Bank data for ${indicatorId} after ${maxRetries} attempts:`, lastError);
  return null;
}

export async function fetchAllSustainableMetrics(countryCode: string = 'FJ') {
  const promises = Object.values(WB_INDICATORS).map(id => fetchWorldBankData(countryCode, id));
  const results = await Promise.all(promises);
  return results.filter(r => r !== null);
}
