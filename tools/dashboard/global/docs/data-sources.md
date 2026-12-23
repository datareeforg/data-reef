# External Data Sources & Integration

## Primary APIs
- **World Bank API** (`services/api/worldBank.js`): Provides official country development indicators. Used to backfill historical metrics (2024-2026).
- **UN STAT API** (`services/api/unStat.js`): UN statistics datasets.

## Fallback Strategies
When direct API data is unavailable, the system enqueues a lookup in the **Research Queue**.
This triggers a background automated job that queries broad documentation or uses LLM-backed scraping to propose a value.
All fallback values are marked as "Medium" or "Low" confidence pending human-in-the-loop (HITL) review.

## Source Reliability Scoring
- World Bank: 0.98
- UN STAT: 0.95
- Generic Government: 0.80
Scores are used by the verification engine to weight the canonical value.