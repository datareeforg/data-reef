# Database & Data Model — Data Reef

This project is intentionally client-side and does not include a server-side database; instead it uses in-memory structures and Websim integration. This document documents the effective "data model" and flow used by the application.

Primary data sources:
- Local static module: /data.js (intelligenceData array) — serves as baseline Guam dataset
- LLM fetched country data via intelligenceForCountry (data.js) using websim.chat.completions
- Cached results in-memory: countryDataCache (Map)

Data model (metric document)
- id: string (unique, e.g., guam-waste-001)
- title: string
- category: string (human readable, often contains SDG)
- verifiedValue: string or "N/A"
- unit: string
- year: string
- status: "Verified" | "Failed"
- confidenceScore: "High" | "Medium" | "Low"
- chartType: string (custom domain types like 'kpi', 'line', 'missing')
- explanation: string
- source: string
- directUrl: string
- originalClaim: string
- evidenceQuote: string
- reason: string
- replacementApplied: string
- sdg: string
- bestPractices: array[string]
- chartData: optional object for Chart.js

Collections (logical)
- intelligenceData (local baseline array)
- fetchedCountryData (entries returned from intelligenceForCountry; cached in countryDataCache)

Data flows
1. User selects country in UI.
2. pages.js calls intelligenceForCountry(country).
3. If country === 'Guam', return intelligenceData (local).
4. Otherwise, intelligenceForCountry:
   - checks in-memory cache
   - if missing, calls websim.chat.completions with JSON mode
   - parses JSON to internal schema, stores in countryDataCache
5. pages.js merges fetched categories with baseline (Guam) to ensure core modules render.

Persistence & caching
- In-memory Map (countryDataCache) persists for the session only.
- No Firestore or server-side DB present in codebase.

Indexes & querying
- getCategories(data) and getDataByCategory(cat, data) provide simple derived views.
- No indexing system required due to small dataset sizes.

Security & provenance
- Each metric includes provenance fields (source, evidenceQuote, reason).
- Audit trail is presented in UI but not persisted externally.

Recommended future DB design (not implemented):
- Firestore collections: metrics, audits, reports, users
- Indexes on country, category, year
- Versioned audit documents for immutability