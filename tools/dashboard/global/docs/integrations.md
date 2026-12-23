# Integrations — Data Reef

This document lists third-party services and external systems referenced in the codebase.

1. Websim (Websim AI)
- Purpose: LLM-based research and AI completions for fetching country metrics, generating AI explanations, and research assistant flows.
- Used by: data.js (intelligenceForCountry), components.js (MissingDataState, PDFReportModal)
- Authentication: Provided implicitly via the Websim environment in which the app runs (window.websim)
- Data exchanged: Prompt text, JSON-mode completions, image generation possibly used in other flows.

2. Chart.js
- Purpose: Chart rendering for metric visualizations.
- Used by: components.js (ChartWrapper)
- Integration: via esm.sh importmap to chart.js/auto

3. jsPDF + html2canvas
- Purpose: Client-side PDF creation and DOM-to-canvas capture for report export.
- Used by: utils.js (buildPdfReport), components.js (PDFReportModal)
- Integration: loaded dynamically via ESM imports from esm.sh

4. Tailwind CSS (CDN)
- Purpose: Styling utilities.
- Used by: index.html includes CDN script; styles reference utility classes.

5. Lucide Preact
- Purpose: Iconography
- Used by: components and pages

6. Browser APIs
- Blob, URL.createObjectURL — CSV export
- window.print — print/export
- HTML5 canvas — chart capture

Notes:
- No external REST APIs (World Bank, UN) are directly integrated in code; LLM prompts ask for verified sources. The codebase includes TODOs to integrate official APIs (see 1.1 note in repo).
- Image assets are loaded from local project paths.