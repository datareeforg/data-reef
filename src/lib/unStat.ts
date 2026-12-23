import { saveMetric } from './db.ts';

const BASE_URL = 'https://unstats.un.org/sdgapi/v1/sdg';

export interface UNStatRecord {
  series: string;
  seriesDescription: string;
  value: string;
  timePeriodStart: number;
  attributes: any;
}

// UN SDG Indicators (Mapped to similar concepts)
export const UN_INDICATORS = {
  POVERTY_RATE: 'SI_POV_DAY1', // Proportion of population below international poverty line
  EDUCATION_ACCESS: 'SE_TOT_GNER', // Gender parity index for gross enrolment ratio
  HEALTH_ACCESS: 'SH_STA_BRTH', // Proportion of births attended by skilled health personnel
  CLEAN_WATER: 'SH_H2O_SAFE', // Proportion of population using safely managed drinking water services
};

export async function fetchUNStatData(countryCode: string = '242', seriesId: string) { // 242 is Fiji (M49 code)
  const url = `${BASE_URL}/Series/Data?seriesCode=${seriesId}&areaCode=${countryCode}&pageSize=1`;
  const maxRetries = 2;
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, {
        mode: 'cors',
        cache: 'default',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data && data.data && data.data[0]) {
        const record = data.data[0] as UNStatRecord;
        const metric = {
          id: `un-${countryCode}-${seriesId}`,
          source: 'UN STAT',
          value: parseFloat(record.value) || 0,
          timestamp: Date.now(),
          countryCode,
          indicatorId: seriesId,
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

  console.error(`Error fetching UN Stat data for ${seriesId} after ${maxRetries} attempts:`, lastError);
  return null;
}

export async function fetchAllUNMetrics(countryCode: string = '242') {
  const promises = Object.values(UN_INDICATORS).map(id => fetchUNStatData(countryCode, id));
  const results = await Promise.all(promises);
  return results.filter(r => r !== null);
}
