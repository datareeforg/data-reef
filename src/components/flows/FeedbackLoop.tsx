/**
 * Feedback Loop panels: stress carried along the urban-to-reef pathway, and how
 * reef response indicators have moved across their recorded history.
 */
import React from 'react';
import { MetricState } from '../../types.ts';

const PATHWAY: { label: string; ids: string[] }[] = [
  { label: 'Urban Production', ids: ['wastewaterQuality', 'stormwaterLoad', 'industrialEffluent', 'emissions', 'freshwaterWithdrawal'] },
  { label: 'Shoreline', ids: ['coastalErosion', 'mangroveCover', 'sedimentation'] },
  { label: 'Ocean Pulse', ids: ['sstAnomaly', 'oceanAcidity', 'oceanTurbidity', 'algalBloom'] },
  { label: 'Living Library', ids: ['coralCover', 'fishBiomass', 'speciesRichness'] },
  { label: 'Living Reef', ids: ['reefHealth', 'calcificationRate', 'structuralComplexity'] },
  { label: 'Human Echo', ids: ['esgTransparency', 'tourismPressure'] },
];

const RESPONSE = ['reefHealth', 'coralCover', 'calcificationRate', 'fishBiomass', 'ecosystemResilience'];

const stressColor = (v: number) => (v >= 0.65 ? 'var(--color-negative)' : v >= 0.45 ? 'var(--color-warning)' : 'var(--color-positive)');

const Sparkline: React.FC<{ values: number[]; color: string }> = ({ values, color }) => {
  const w = 96, h = 28;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * w},${h - 3 - ((v - min) / span) * (h - 6)}`);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0" aria-hidden="true">
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1].split(',')[0]} cy={pts[pts.length - 1].split(',')[1]} r="2.5" fill={color} />
    </svg>
  );
};

export const FeedbackLoop: React.FC<{ metrics: Record<string, MetricState> }> = ({ metrics }) => {
  const pathway = PATHWAY.map(stage => {
    const ms = stage.ids.map(id => metrics[id]).filter(Boolean);
    const stress = ms.length ? ms.reduce((a, m) => a + m.stress, 0) / ms.length : 0;
    return { ...stage, stress, count: ms.length };
  });

  const responses = RESPONSE.map(id => metrics[id]).filter(m => m && m.history?.length >= 2);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
      <div className="p-5 md:p-6 glass-card rounded-2xl border border-line space-y-4">
        <div>
          <h3 className="text-2xl font-sans text-fg font-semibold">Urban-to-Reef Pathway</h3>
          <p className="text-xs text-muted mt-1">Mean stress of each layer's indicators, upstream to downstream.</p>
        </div>
        <ol className="space-y-3">
          {pathway.map((s, i) => (
            <li key={s.label} className="space-y-1">
              <div className="flex justify-between text-xs text-muted">
                <span>{i + 1}. {s.label}</span>
                <span style={{ color: stressColor(s.stress) }}>{(s.stress * 100).toFixed(0)}%</span>
              </div>
              <div className="h-1.5 bg-fg/10 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${s.stress * 100}%`, backgroundColor: stressColor(s.stress) }} />
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="p-5 md:p-6 glass-card rounded-2xl border border-line space-y-4">
        <div>
          <h3 className="text-2xl font-sans text-fg font-semibold">Reef Response</h3>
          <p className="text-xs text-muted mt-1">Recorded trajectory of reef condition indicators.</p>
        </div>
        <ul className="divide-y divide-line">
          {responses.map(m => {
            const first = m.history[0], last = m.history[m.history.length - 1];
            const change = first ? (last - first) / first : 0;
            const color = change < 0 ? 'var(--color-negative)' : 'var(--color-positive)';
            return (
              <li key={m.id} className="flex items-center gap-3 py-2.5">
                <span className="flex-1 min-w-0 text-sm font-sans text-fg truncate font-semibold">{m.label}</span>
                <Sparkline values={m.history} color={color} />
                <span className="w-14 text-right text-xs font-mono" style={{ color }}>
                  {change > 0 ? '+' : ''}{(change * 100).toFixed(0)}%
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
