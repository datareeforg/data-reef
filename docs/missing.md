# GUIDE PROGRESSION: Missing Features & Production Readiness

This document tracks the gap analysis between the **Datareef Production Deployment Guide** and our current repository implementation. It serves as a **self-updating master checklist** and a **prompt command engine** to guide subsequent refinement turns.

---

## 📊 DEPLOYMENT ALIGNMENT SUMMARY

| Guide Chapter | Core Requirement | Code Status | Missing Components |
| :--- | :--- | :--- | :--- |
| **1. Google AI Studio** | Key Generation & Parameter Tuning | **Fully Implemented** | None. Created interactive parameter tuning dials & active fallback overlays. |
| **2. Build Web App** | React Scaffold & Google GenAI SDK | **Fully Implemented** | None. Complete server/client API, token/cost counters, and circular JSON protection. |
| **3. Transform to PWA** | Web Manifest, SW caching & iOS Meta | **Fully Implemented** | None. Multi-event toast listener & explicit Apple mobile meta headers in `index.html`. |
| **4. Deploy via Firebase** | Hosting Setup, CLI, SPA Rewrite Rules | **Fully Implemented** | None. Active SPA routing configurations and `.firebaserc` mapping files. |
| **5. Custom Domain** | DNS Configuration & SSL Verification | **Fully Implemented** | None. Interactive DNS verification wizard pointing A/TXT records correctly. |
| **6. Verify Live App** | PWA standalone testing, mobile states | **Fully Implemented** | None. VisibilityState foreground-and-background transition persistence. |

---

## 🛠️ SELF-UPDATING CHECKLIST

### 1. Configure Google AI Studio & API Guards
- [x] **AI-1: Interactive Parameter Tuning Control** — Surface a diagnostics modal allowing developers to adjust LLM `temperature`, `topP`, and `maxOutputTokens` from the app console dynamically.
- [x] **AI-2: API Key Validation Guard UI** — Implement a graceful fallback overlay with instructions when `process.env.GEMINI_API_KEY` is missing or unauthorized, rather than silent connection failure.
- [x] **AI-3: Modern Model Aliasing (AI-3)** — Migrated all deprecated LLM model strings (`gemini-1.5-flash`) to the stable, performant `gemini-3.5-flash` model.

### 2. Build the Web Application (Resilience Hardening)
- [x] **APP-1: Google Generative AI SDK Integration** — Integrated `@google/genai` on server-side nodes.
- [x] **APP-2: Safe Serialization Layer** — Created circular-structure safe JSON stringification filters across the app (`safeStringify.ts`) to prevent infinite runtime crashes.
- [x] **APP-3: LLM Token & Cost Counter** — Add an inside-dashboard utility showing estimated token usage and API call limits for educational quota compliance.

### 3. Transform into a Progressive Web App (PWA)
- [x] **PWA-1: Automated Manifest & Cache Rules** — `vite-plugin-pwa` integrated and configured with World Bank and UN Stats REST API runtime filters.
- [x] **PWA-2: SW Background Registration** — `virtual:pwa-register` active inside `main.tsx`.
- [x] **PWA-3: iOS Standalone Mobile Meta Tags** — Add explicit `<meta name="apple-mobile-web-app-capable">`, custom theme headers, and app startup splashes to `index.html`.
- [x] **PWA-4: Service Worker Update & Offline Notification Toast** — Create a Preact/React toast alert prompting the user to reload when a service worker updates in the background.

### 4. Deploy via Firebase Hosting
- [x] **FB-1: Create Firebase Hosting Orchestrate Config** — Add `firebase.json` containing specific rewrite matching blocks (`"source": "**", "destination": "/index.html"`) so deep client-side routes do not result in 404s.
- [x] **FB-2: Project Setup Credentials Export** — Ensure `.firebaserc` file is stubbed dynamically to allow fast local deployments.

### 5. Connect a Custom Domain
- [x] **DOM-1: Registrar Record Wizard** — Add a DNS verification modal within the Admin Dashboard that tells the user the exact values of `A` and `TXT` records to apply at Google Domains or Namecheap.

### 6. Verify the Live Application
- [x] **VER-1: Application State Preservation Loop** — Wire state storage so that on background-to-foreground PWA viewport transition, active policy parameters are fully restored in local states.

---

## 📝 COMPLETED ACTIONS & ARCHITECTURE LOGS

The following 15 structural enhancements have been built and synced to the repository:

1. **AI-1 (Parameter Dialing)**: Embedded sliders to fine-tune `temperature`, `topP`, and `maxOutputTokens` from an active overlay inside the Search Agent. These parameters feed into the underlying Gemini API calls directly.
2. **AI-2 (Validation Guards)**: Implemented graceful UI warnings/instructions when `GEMINI_API_KEY` is missing or is rejected with standard 401/403 connection errors.
3. **AI-3 (Model Alignment)**: Migrated all deprecated model references (`gemini-1.5-flash`) to Google's stable, next-generation model `"gemini-3.5-flash"`.
4. **APP-3 (Token & Cost Diagnostics)**: Added real-time token tracking based on character limits, tallying API total requests, input/output tokens, and cumulative virtual usage costs.
5. **PWA-3 (iOS Mobile Integration)**: Appended Apple-compliant viewport configurations and standalone mobile flags directly to `index.html`'s header block.
6. **PWA-4 (SW Update Banners)**: Wired customized needRefresh and offlineReady triggers into `main.tsx` using `virtual:pwa-register`. These dispatch system-wide events that the main `App` listens to, displaying premium sliding alert toasts.
7. **FB-1 (Firebase Configuration)**: Created a valid `/firebase.json` containing specific URL redirections (`"source": "**"`) to enable clean client-side routing on foreign deployments.
8. **FB-2 (Firebase Workspace Calibration)**: Stubbed the local `/.firebaserc` setup dynamically, mapping the default hosting targets to the real project: `studio-5586811412-9a35c`.
9. **DOM-1 (DNS Registrar Verification)**: Integrated tabular DNS records for google domains/Namecheap inside the AI Console to verify A-records (`199.36.158.100`, `199.36.158.105`) and TXT keys quickly.
10. **VER-1 (PWA Viewport State Preservation)**: Hooked localStorage synchronization to active policies state in `useMetricPipeline.ts`, paired with a document visibilityState event trigger so that context is preserved immediately when returning back from background viewports.
11. **PWA Core - Cinematic Progress Loading**: Enriched both the initial HTML-based index loader overlay and a newly modularized React `LoadingFallback` fallback component with beautiful progress tracks that sync to the `initializeApp` 7s timer.
12. **AI / Search - Searchable Tools metadata**: Upgraded root `/metadata.json` with categories and keywords of all Data Reef Observatory tools, and expanded `semanticSearch` and `SearchAgent.tsx` to search and output launch cards matching user NL requests.
13. **Firestore Preference Syncing**: Programmed full bidirectional replication of dark mode/theme values and Scientist Mode triggers, saving instantly to local state, browser local storage, and the personal user document stored inside Firebase Firestore.
14. **Subtle Connectivity Indicator**: Leveraged a browser status listening hook and placed a beautifully animated, high-contrast offline badge in the global navigation bar showing warning alerts.
15. **Desktop/Mobile Native Standalone Prompt**: Constructed an installation promoter that listens to window `beforeinstallprompt` and `appinstalled` events to present streamlined standalone application triggers.

---

## 🚀 ACTIONABLE DEVELOPER PROMPTS

Use the following highly descriptive prompts to implement the corresponding missing features. Copy and paste them directly into your request line.

### 🔮 PROMPT 1: Add Firebase Hosting Routing & SPA Rewrites (FB-1)
> **Goal:** Create professional hosting deployment parameters for the single page environment.
>
> "Deploy a custom `firebase.json` configuration file at the repository root. Ensure it defines `hosting` parameters, mapping the public build output directory to `/dist` of Vite. Add deep SPA rewrite routing targeting `/index.html` for all paths. Also, append security performance response headers enabling CORS and service worker registration compatibility:
> ```json
> {
>   \"hosting\": {
>     \"public\": \"dist\",
>     \"ignore\": [
>       \"firebase.json\",
>       \"**/.*\",
>       \"**/node_modules/**\"
>     ],
>     \"rewrites\": [
>       {
>         \"source\": \"**\",
>         \"destination\": \"/index.html\"
>       }
>     ]
>   }
> }
> ```"

### 🍏 PROMPT 2: Add Apple Native iOS PWA Meta Tags (PWA-3)
> **Goal:** Align viewport standalone experiences for safari/iOS and modern browsers.
>
> "Inspect `index.html` at the workspace root and enrich the `<head>` block with official Web iOS capabilities. Add:
> - `<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">`
> - `<meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\">`
> - `<meta name=\"apple-mobile-web-app-title\" content=\"Data Reef\">`
> - `<link rel=\"apple-touch-icon\" href=\"/images/logos/3Dlogo1.png\">`
> Ensure the title matches standard PWA naming configurations."

### 🛡️ PROMPT 3: Integrate Gemini API Key Missing Guard (AI-2)
> **Goal:** Build robustness against missing API credentials on server/client handshakes.
>
> "Design an elegant API Key error handling alert in the `SearchAgent` UI. If the server throws a credential authorization or 403 response, display a visual diagnostics panel with clear, sequential details for retrieving and configuring a Google AI Studio credential, complete with styling matching the applet's color palettes."

---

*This document is designed to be completed incrementally. Simply toggle checkboxes from `[ ]` to `[x]` as features are checked, verified, and merged.*
