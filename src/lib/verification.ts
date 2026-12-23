import { getMetricsByIndicator } from './db.ts';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low' | 'Conflict';

export interface VerificationResult {
  indicatorId: string;
  finalValue: number;
  confidence: ConfidenceLevel;
  sources: string[];
  lastVerified: number;
  message?: string;
}

/**
 * Robust verification layer across multiple independent sources.
 * Agreement requirement: At least 2 sources within 5% tolerance.
 */
export async function verifyIndicator(indicatorId: string): Promise<VerificationResult> {
  const cachedMetrics = await getMetricsByIndicator(indicatorId);
  
  if (cachedMetrics.length === 0) {
    return {
      indicatorId,
      finalValue: 0,
      confidence: 'Low',
      sources: [],
      lastVerified: Date.now(),
      message: 'No data sources found for validation.'
    };
  }

  const values = cachedMetrics.map(m => m.value);
  const sources = cachedMetrics.map(m => m.source);
  
  // Basic agreement logic: Find clusters of values within 5% variance
  const tolerance = 0.05;
  let clusters: { value: number, count: number, sources: string[] }[] = [];

  values.forEach((v, i) => {
    const existing = clusters.find(c => Math.abs(c.value - v) / Math.max(v, 1e-6) <= tolerance);
    if (existing) {
      existing.count++;
      existing.sources.push(sources[i]);
    } else {
      clusters.push({ value: v, count: 1, sources: [sources[i]] });
    }
  });

  // Sort clusters by count
  clusters.sort((a, b) => b.count - a.count);

  const bestCluster = clusters[0];

  if (bestCluster.count >= 2) {
    return {
      indicatorId,
      finalValue: bestCluster.value,
      confidence: 'High',
      sources: bestCluster.sources,
      lastVerified: Date.now(),
      message: `Verified by ${bestCluster.count} independent sources.`
    };
  }

  if (clusters.length > 1 && clusters[0].count === 1 && clusters[1].count === 1) {
    return {
      indicatorId,
      finalValue: bestCluster.value,
      confidence: 'Conflict',
      sources: sources,
      lastVerified: Date.now(),
      message: 'Conflicting single-source data detected. Review required.'
    };
  }

  return {
    indicatorId,
    finalValue: bestCluster.value,
    confidence: 'Medium',
    sources: bestCluster.sources,
    lastVerified: Date.now(),
    message: 'Single source reliability. Cross-referencing recommended.'
  };
}
