# AGENT MEMORY: Long-term Intelligence

## DESIGN DECISIONS
- **Scholarly Ink Aesthetic**: Chosen to differentiate Data Reef from generic "tech dashboards." Prioritizes paper-like textures, serif italics, and monospace accents.
- **Metric-First Navigation**: Navigation is based on ecological layers (City, Ocean, Reef) rather than standard pages, reflecting the systemic nature of the environment.
- **AI-Mediated Truth**: We don't just show data; we use AI to estimat missing values and verify conflicting sources, positioning the system as an "intelligent agent" rather than a database.

## KNOWN LIMITATIONS
- **Firestore Query Limits**: Complex multi-collection filtering is handled client-side due to Firestore's index requirements.
- **World Bank Latency**: External APIs can take >3s; always use optimistic UI or robust loading indicators.

## OPTIMIZATION OPPORTUNITIES
- **SVG Complexity**: Some MetricGlyphs have many filters. Consider baking complex SVG effects into WebGL shaders if performance drops.
- **Bundle Size**: Three.js is large. Ensure tree-shaking is optimal and use `lazy` for all non-critical components.

## MEMORY OPTIMIZATION PROMPTS
- [ ] **Expand Documentation Coverage**: Analyze `src/services` for undocumented business logic.
- [ ] **Identify Outdated Assumptions**: Audit `constants.ts` for metrics that have been superseded by dynamic fetching.
- [ ] **Consolidate Patterns**: Merge redundant animation logic into shared `hooks/useFluidMotion.ts`.
