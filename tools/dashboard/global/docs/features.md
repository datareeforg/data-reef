# Features Inventory — Data Reef

This file inventories features actually present in the repository as of this snapshot. Each feature includes a short description, technical components, user benefit, and a checklist of prompts for Missing features, Hardening, and Enhancements.

# Features Roadmap (Auto-Updating)

## ✅ Completed
- [x] Multi-source verification (LLM-backed + schema)
- [x] Client-side CSV export with provenance metadata
- [x] PDF report builder with AI explanations
- [x] Chart diversity expansion & metric-based color system
- [x] Offline-first sync engine for field data
- [x] Research queue workflow for missing metrics
- [x] Multi-year data projection (2024-2026)
- [x] Automated Asset Manifest & CDN Migration Pipeline

## 🔄 In Progress
- [ ] Server-side PDF generation for larger reports
- [ ] Integrate World Bank / UN APIs directly in client
- [ ] Deep-linking to audit entries

## 🚀 Suggested Improvements (Auto-Generated)

### 📊 Dashboard Interaction & Hardening
- [ ] **Cross-Scenario Persistence**: Allow users to save and compare multi-metric intervention scenarios across sessions.
- [ ] **Data Lineage Visualization**: A node-link diagram showing the exact path from raw source (UR/WorldBank) to the final dashboard metric.
- [ ] **Anomaly Detection**: Highlight metrics that deviate significantly from historical trends or peer-country benchmarks.
- [ ] **Cryptographic Verification**: Sign every dashboard state with a server-side private key to ensure report integrity.
- [ ] **Role-Based Audit Views**: Different levels of audit detail for "Public", "Researcher", and "Policy Maker".

### 🌍 Global Dashboard Expansion
- [ ] **Regional Aggregation**: View roll-up metrics for regions like "Pacific SIDS" or "Caribbean SIDS".
- [ ] **Dynamic Comparison Tool**: Side-by-side dashboard views for two different countries/territories.
- [ ] **Live Telemetry Injection**: Support for connecting real-time IoT sensors (e.g., thermal buoys) directly to the dashboard.

### 🎨 Visual & Storytelling Enhancements
- [ ] **Sankey Flow of Nutrients**: Visualize the "Land-to-Sea" transition as a Sankey diagram showing nutrient loads.
- [ ] **Animated Time-Series**: Playback data changes over the last decade as a video-like narrative.
- [ ] **Interactive Geo-Spatial Maps**: Choropleth maps for SIDS indicators with drill-down capabilities.

### 🤖 AI-Agent Advancements
- [ ] **Autonomous Source Discovery**: AI agent proactively monitors official SIDS repositories for new data publications.
- [ ] **Predictive Alerting**: AI suggests policy interventions when climate risk thresholds are breached in the modeling.
- [ ] **Multilingual Reporting**: Auto-translate dashboard narratives and PDF reports into local SIDS languages.

### Feature — Verification-Based Dashboard
Description:
A single-page dashboard that presents verified sustainability metrics, preferring system-verified evidence and marking missing metrics explicitly.

Technology:
- Preact + HTM
- Chart.js
- Websim chat completions (LLM) for research
- Client-side caching (in-memory Map)
- Static data module (data.js)

User Benefit:
Provides a trust-first view of sustainability indicators with audit trails and explicit provenance.

Prompts checklist:
- [ ] Prompt to add missing-source auto-lookup (Missing feature)
- [ ] Prompt to implement multi-source verification & thresholds (Hardening)
- [ ] Prompt to add UI improvements for evidence comparison (Enhancement)

---

### Feature — Metric Cards with Audit Trail
Description:
Interactive metric cards showing chart, explanation, best practices, and a "Trace Data" audit modal.

Technology:
- components.js: MetricCard, AuditBlock
- ChartWrapper (Chart.js lifecycle handling)
- PDF/CSV export hooks for snapshots

User Benefit:
Enables progressive disclosure and inspection of provenance for each metric.

Prompts checklist:
- [ ] Prompt to add deep-linking to audit entries (Missing feature)
- [ ] Prompt to add cryptographic hashing of audit records (Hardening)
- [ ] Prompt to implement versioned audit timeline UI (Enhancement)

---

### Feature — PDF Report Builder Modal
Description:
Modal for selecting metrics, generating AI explanations, previewing, and exporting multi-page PDF reports including charts.

Technology:
- components.js: PDFReportModal
- jsPDF + html2canvas dynamic chart capture
- websim.chat for AI explanations

User Benefit:
Creates branded, exportable intelligence reports with AI summaries.

Prompts checklist:
- [ ] Prompt to implement server-side PDF generation for larger reports (Missing feature)
- [ ] Prompt to sign-and-hash PDF for provenance (Hardening)
- [ ] Prompt to add templating and localization support (Enhancement)

---

### Feature — Missing Data Research (Deep Research)
Description:
When metrics are marked "missing", users can trigger AI research that attempts to find authoritative sources.

Technology:
- components.js: MissingDataState
- websim.chat completions calls

User Benefit:
Assists users to locate primary sources for missing metrics without fabricating values.

Prompts checklist:
- [ ] Prompt to integrate World Bank / UN APIs for automated lookups (Missing feature)
- [ ] Prompt to add rate-limited, auditable research queue (Hardening)
- [ ] Prompt to expose researcher annotations and suggestions in UI (Enhancement)

---

### Feature — CSV Export
Description:
Client-side CSV export of current dataset.

Technology:
- utils.js: downloadCSV
- Blob and URL.createObjectURL

User Benefit:
Easily share and analyze data offline.

Prompts checklist:
- [ ] Prompt to add column selection and filters (Missing feature)
- [ ] Prompt to add background worker for large exports (Hardening)
- [ ] Prompt to add CSV signing with metadata (Enhancement)

---

### Feature — Print / Export (Print-optimized styling)
Description:
Print-optimized layout & CSS that simulates PDF export including page breaks and print-friendly styles.

Technology:
- styles.css: @media print rules
- app.js print rendering flow

User Benefit:
Reliable print outputs and a fallback PDF export via browser.

Prompts checklist:
- [ ] Prompt to convert print pages to high-resolution PDF server-side (Missing feature)
- [ ] Prompt to sanitize and lock print assets (Hardening)
- [ ] Prompt to add accessible print templates (Enhancement)

---

### Feature — Country Selection & AI Data Fetching
Description:
Select from UN SIDS dropdown to fetch country-specific metrics via intelligenceForCountry which may return static Guam data or call the LLM for other countries.

Technology:
- pages.js: CoverPage and DashboardPage flow
- data.js: intelligenceForCountry (uses websim.chat.completions)

User Benefit:
Rapid multi-location coverage across SIDS with consistent schema and caching.

Prompts checklist:
- [ ] Prompt to add World Bank / official API fallback for automated verified data (Missing feature)
- [ ] Prompt to add debounced selection and request queue with rate-limits (Hardening)
- [ ] Prompt to add user notification of source freshness (Enhancement)

---

### Feature — Asset Manifest & CDN Migration Pipeline
Description:
Automated system for identifying, hashing, and migrating static assets to a CDN, including code updates to use integrity-verified URLs.

Technology:
- scripts/asset-manifest.js (Node.js/Crypto)
- scripts/update-assets.js (Path mapping & Regex replacement)
- asset-manifest.json (Mapping repository)

User Benefit:
Ensures high-performance asset delivery via CDN with subresource integrity (SRI) and automated project updates.

Prompts checklist:
- [ ] Prompt to integrate with real cloud storage (GCS/S3) (Missing feature)
- [ ] Prompt to implement automated image optimization in pipeline (Enhancement)
- [ ] Prompt to add build-time validation of integrity hashes (Hardening)

---

Notes:
This inventory reflects features observed directly in the repository files (app.js, pages.js, components.js, data.js, utils.js, styles.css). Keep this list up-to-date as code changes.