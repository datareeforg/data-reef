/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MetricState } from '../types.ts';
import { safeStringify } from '../utils/safeStringify.ts';

export interface SDGTarget {
  id: string;
  title: string;
  description: string;
  progress: number; // 0 to 1
}

export const SDG_METADATA: Record<string, { targets: SDGTarget[] }> = {
  'SDG 14': {
    targets: [
      { id: '14.1', title: 'Marine Pollution', description: 'Reduce marine pollution of all kinds.', progress: 0.65 },
      { id: '14.2', title: 'Ecosystem Protection', description: 'Sustainably manage and protect marine and coastal ecosystems.', progress: 0.42 },
      { id: '14.5', title: 'Conservation Areas', description: 'Conserve at least 10 per cent of coastal and marine areas.', progress: 0.88 },
    ]
  },
  'SDG 13': {
    targets: [
      { id: '13.1', title: 'Resilience', description: 'Strengthen resilience and adaptive capacity to climate-related hazards.', progress: 0.35 },
    ]
  }
};

/**
 * Calculates a financial risk profile based on ecological stress levels.
 * ESG Risk Score: 0 (Low Risk) to 100 (High Risk)
 */
export const calculateESGRiskScore = (metric: MetricState): number => {
  const baseStress = metric.stress * 60;
  const confidencePenalty = metric.confidence === 'inferred' ? 15 : metric.confidence === 'modeled' ? 5 : 0;
  const volatility = Math.abs(metric.value - (metric.history[metric.history.length - 2] || metric.value)) * 20;
  
  return Math.min(100, Math.max(0, baseStress + confidencePenalty + volatility));
};

/**
 * Suggests related metrics based on statistical correlation or domain proximity.
 */
export const getRelatedMetrics = (activeMetric: MetricState, allMetrics: Record<string, MetricState>): MetricState[] => {
  return Object.values(allMetrics)
    .filter(m => m.id !== activeMetric.id)
    .filter(m => (activeMetric.sdg && m.sdg === activeMetric.sdg) || (activeMetric.layer && m.layer === activeMetric.layer))
    .slice(0, 3);
};

/**
 * Sanitizes user-provided text to prevent XSS.
 */
export const sanitizeInput = (text: string): string => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/**
 * Exports data to CSV or JSON.
 */
export const downloadData = (data: any, filename: string, format: 'csv' | 'json') => {
  let content = '';
  let mimeType = '';

  if (format === 'json') {
    content = safeStringify(data, 2);
    mimeType = 'application/json';
  } else {
    // Basic CSV conversion for metric history
    const headers = ['Timestamp', 'Value'];
    const rows = data.history.map((v: number, i: number) => [new Date(Date.now() - (data.history.length - i) * 86400000).toISOString(), v]);
    content = [headers, ...rows].map(r => r.join(',')).join('\n');
    mimeType = 'text/csv';
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.${format}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
