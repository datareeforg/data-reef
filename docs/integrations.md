# INTEGRATION MAP: Data Reef Connectors

## EXTERNAL SERVICES

### 1. World Bank (Sustainable Development Data)
- **Purpose**: Verified ecological and economic indicators.
- **Data Flow**: Indicator ID → API Fetch (Proxy/CORS) → Verification Logic → Metric State.
- **Fail Impact**: System falls back to AI-Estimated values using Gemini.
- **Latency**: High (requires retry logic).

### 2. UN Stats (SDG Tracker)
- **Purpose**: Global Sustainable Development Goal alignment.
- **Data Flow**: UN Portal → Indicator Fetch → useMetricPipeline correlation.
- **Auth**: Public API (Rate Limited).

### 3. Google Gemini (Model: gemini-3-flash-preview)
- **Purpose**: Natural Language Processing, Simulation Research, Image Description.
- **Internal Hooks**: `SearchAgent.tsx`, `nlQueryEngine.ts`, `worldbank-api.ts` (Estimator).
- **Security**: Server-side proxy / Env variable selection.

### 4. Firebase Ecosystem
- **Firestore**: Real-time synchronization.
- **Auth**: Google Social Login + RBAC.
- **Hosting**: Edge deployment.

### 5. Mapbox / Three.js
- **Purpose**: Spatial visualization and procedural reef rendering.
- **Dependency**: `mapbox-gl`, `three`, `@react-three/fiber` (where applicable).
