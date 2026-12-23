# Chart & Visualization System

## Supported Types
- **line / area / spline**: Multi-year trends (2024-2026).
- **bar / grouped-bar / stacked-bar**: Metric comparisons.
- **pie / doughnut / gauge**: Composition & target progress.
- **forecast**: Extends historical data (2024-2025) into projections (2026).
- **anomaly**: Highlights data points diverging > 10% from baseline.

## Color System
Metric-based mappings ensure consistent color meaning across views:
- **Economic**: Blue / Indigo
- **Environmental**: Teal / Emerald
- **Social**: Orange / Amber
- **Risk**: Red
- **Infrastructure**: Purple

Colors adapt for light/dark modes and colorblind safety via `services/colorSystem.js`.

## Data Requirements
All charts expect a multi-year footprint (`history: [{year: 2024, value: x}, {year: 2025, value: y}, {year: 2026, value: z, isForecast: true}]`). If 2026 is missing, a forecast projection is calculated and labeled automatically.