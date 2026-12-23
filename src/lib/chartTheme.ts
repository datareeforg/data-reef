// One chart theme for Recharts (SVG) and Chart.js (canvas).
// Colours come from the design tokens in index.css, so charts follow the
// light/dark toggle. Recharts can take CSS variables directly; Chart.js draws
// to canvas, so it gets resolved values and is refreshed on theme change.
import { Chart as ChartJS, Tooltip, Legend } from 'chart.js';

// Register the plugins whose defaults we theme, so later registrations don't reset them
ChartJS.register(Tooltip, Legend);

export const CHART_FONT_FAMILY = '"JetBrains Mono", monospace';
export const CHART_FONT_SIZE = 12;

const v = (name: string) => `var(--color-${name})`;

/** Token colours usable in SVG (Recharts) and style props. */
export const chartVars = {
  data: v('data'),
  accent: v('accent'),
  positive: v('positive'),
  warning: v('warning'),
  negative: v('negative'),
  muted: v('muted'),
  fg: v('fg'),
  grid: 'var(--ds-grid)',
};

/** Series order for multi-series charts. */
export const SERIES = [chartVars.data, chartVars.accent, chartVars.warning, chartVars.positive, chartVars.negative];

/** Resolve a token to a concrete colour (for canvas). */
export function resolveToken(name: string): string {
  if (typeof document === 'undefined') return '#888';
  const raw = getComputedStyle(document.documentElement).getPropertyValue(`--ds-${name}`).trim();
  return raw || '#888';
}

// ---- Recharts presets: spread these onto the components ----
export const rcGrid = { strokeDasharray: '3 3', vertical: false, stroke: chartVars.grid } as const;
export const rcAxis = {
  axisLine: false,
  tickLine: false,
  tick: { fontSize: CHART_FONT_SIZE, fill: chartVars.muted, fontFamily: CHART_FONT_FAMILY },
} as const;
export const rcTooltip = {
  contentStyle: {
    backgroundColor: v('raised'),
    border: `1px solid ${v('line')}`,
    borderRadius: '0.75rem',
    color: v('fg'),
    fontFamily: 'Inter, sans-serif',
    fontSize: CHART_FONT_SIZE,
    boxShadow: 'none',
  },
  labelStyle: { color: v('muted'), fontSize: CHART_FONT_SIZE },
  itemStyle: { color: v('fg'), fontFamily: CHART_FONT_FAMILY, fontVariantNumeric: 'tabular-nums' },
  cursor: { stroke: chartVars.grid },
} as const;

// ---- Chart.js: global defaults, re-applied whenever the theme flips ----
export function applyChartJsTheme() {
  const muted = resolveToken('muted');
  const grid = resolveToken('grid');
  const d = ChartJS.defaults;
  d.font.family = CHART_FONT_FAMILY;
  d.font.size = CHART_FONT_SIZE;
  d.color = muted;
  d.borderColor = grid;
  d.scale.grid.color = grid;
  d.scale.ticks.color = muted;
  const tt = d.plugins.tooltip;
  tt.backgroundColor = resolveToken('raised');
  tt.titleColor = muted;
  tt.bodyColor = resolveToken('fg');
  tt.borderColor = resolveToken('line');
  tt.borderWidth = 1;
  tt.cornerRadius = 12;
  tt.padding = 10;
  tt.titleFont = { family: 'Inter, sans-serif', size: CHART_FONT_SIZE };
  tt.bodyFont = { family: CHART_FONT_FAMILY, size: CHART_FONT_SIZE };
  d.plugins.legend.labels.font = { family: 'Inter, sans-serif', size: CHART_FONT_SIZE };
  d.plugins.legend.labels.color = muted;
  Object.values(ChartJS.instances).forEach((c: any) => c.update('none'));
}

let watching = false;
export function initChartTheme() {
  applyChartJsTheme();
  if (watching || typeof MutationObserver === 'undefined') return;
  watching = true;
  new MutationObserver(() => applyChartJsTheme()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  // Tokens arrive once the in-browser Tailwind compile injects its stylesheet
  new MutationObserver(() => applyChartJsTheme()).observe(document.head, { childList: true });
}
