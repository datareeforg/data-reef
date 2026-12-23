/**
 * Threshold-based reef health alerts for the Global Sustainability hub.
 * Pure rule evaluation + localStorage persistence; the UI lives in ReefAlertCenter.
 */
import { MetricState, GlobalMetrics } from '../../types.ts';
import { Metric } from './globalData.ts';

export type AlertSeverity = 'critical' | 'warning' | 'positive';

export interface ReefAlert {
  id: string;            // deterministic per condition, so the same change never alerts twice
  severity: AlertSeverity;
  title: string;
  detail: string;
  at: number;
  read: boolean;
}

export const THRESHOLDS = {
  /** Reef Health Index change (absolute, 0-1) since the last visit that counts as significant */
  indexShift: 0.03,
  /** Reef Health Index level below which the reef is flagged critical */
  criticalHealth: 0.4,
  /** Relative change between the last two observations of a reef metric */
  metricChange: 0.12,
  /** Relative change that escalates a metric alert to critical */
  metricCritical: 0.2,
  /** Year-over-year relative change in a country's marine protected area */
  mpaChange: 0.1,
};

/** Reef metrics watched; `inverse` means a rise is bad news. */
const WATCHED: { id: string; inverse?: boolean }[] = [
  { id: 'reefHealth' },
  { id: 'coralCover' },
  { id: 'calcificationRate' },
  { id: 'structuralComplexity' },
  { id: 'fishBiomass' },
  { id: 'ecosystemResilience' },
  { id: 'reefStress', inverse: true },
  { id: 'sstAnomaly', inverse: true },
];

const pct = (v: number) => `${v > 0 ? '+' : ''}${(v * 100).toFixed(1)}%`;

type Candidate = Omit<ReefAlert, 'at' | 'read'>;

export function evaluateReefAlerts(
  metrics: Record<string, MetricState>,
  globalMetrics: GlobalMetrics,
  baselineIndex: number | null,
  country?: { name: string; metrics: Metric[] },
): Candidate[] {
  const out: Candidate[] = [];
  const rhi = globalMetrics.reefHealthIndex;

  // 1. Reef Health Index below the critical band
  if (rhi < THRESHOLDS.criticalHealth) {
    out.push({
      id: 'rhi-critical-band',
      severity: 'critical',
      title: `Reef Health Index at ${(rhi * 100).toFixed(1)}%`,
      detail: `Below the ${(THRESHOLDS.criticalHealth * 100).toFixed(0)}% critical threshold. Thermal and acidity stress dominate the composite.`,
    });
  }

  // 2. Reef Health Index shift since last visit
  if (baselineIndex != null) {
    const delta = rhi - baselineIndex;
    if (Math.abs(delta) >= THRESHOLDS.indexShift) {
      out.push({
        id: `rhi-shift-${baselineIndex.toFixed(3)}-${rhi.toFixed(3)}`,
        severity: delta > 0 ? 'positive' : 'critical',
        title: `Reef Health Index ${delta > 0 ? 'rose' : 'fell'} ${Math.abs(delta * 100).toFixed(1)} pts`,
        detail: `From ${(baselineIndex * 100).toFixed(1)}% to ${(rhi * 100).toFixed(1)}% since your last review, following policy or data changes.`,
      });
    }
  }

  // 3. Significant step change in individual reef metrics
  for (const w of WATCHED) {
    const m = metrics[w.id];
    if (!m?.history || m.history.length < 2) continue;
    const [prev, last] = m.history.slice(-2);
    if (!prev) continue;
    const rel = (last - prev) / prev;
    if (Math.abs(rel) < THRESHOLDS.metricChange) continue;
    const bad = w.inverse ? rel > 0 : rel < 0;
    out.push({
      id: `metric-${w.id}-${prev}-${last}`,
      severity: !bad ? 'positive' : Math.abs(rel) >= THRESHOLDS.metricCritical ? 'critical' : 'warning',
      title: `${m.label} ${pct(rel)}`,
      detail: `Latest observation moved from ${(prev * 100).toFixed(0)} to ${(last * 100).toFixed(0)}${m.impact ? ` · ${m.impact}` : ''}.`,
    });
  }

  // 4. Country marine protection year-over-year change
  const mpa = country?.metrics.find(m => m.id.startsWith('marine_protected'));
  const hist = mpa?.history?.filter(h => h.value != null) as { year: string; value: number }[] | undefined;
  if (country && hist && hist.length >= 2) {
    const [a, b] = hist.slice(-2);
    if (a.value > 0) {
      const rel = (b.value - a.value) / a.value;
      if (Math.abs(rel) >= THRESHOLDS.mpaChange) {
        out.push({
          id: `mpa-${country.name}-${a.year}-${b.year}`,
          severity: rel > 0 ? 'positive' : 'warning',
          title: `${country.name}: marine protection ${pct(rel)}`,
          detail: `Protected territorial waters went from ${a.value.toFixed(1)}% (${a.year}) to ${b.value.toFixed(1)}% (${b.year}).`,
        });
      }
    }
  }

  return out;
}

const ALERTS_KEY = 'reef_alerts_v1';
const BASELINE_KEY = 'reef_alert_baseline_v1';

export function loadAlerts(): ReefAlert[] {
  try { return JSON.parse(localStorage.getItem(ALERTS_KEY) || '[]'); } catch { return []; }
}
export function saveAlerts(alerts: ReefAlert[]) {
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts.slice(0, 40)));
}
export function loadBaseline(): number | null {
  const v = localStorage.getItem(BASELINE_KEY);
  return v == null ? null : Number(v);
}
export function saveBaseline(v: number) {
  localStorage.setItem(BASELINE_KEY, String(v));
}
