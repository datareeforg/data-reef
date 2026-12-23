# SYSTEM ARCHITECTURE: Data Reef Intelligence Mesh

## CORE ARCHITECTURE
Data Reef is a full-stack intelligence platform built on a "Decentralized Truth" model, bridging cloud-based predictive engines with specialized client-side visualization layers.

### 1. Frontend: The Visualization Theater
- **Framework**: React 19 (High-performance rendering)
- **Styling**: Tailwind CSS v4 (Scholarly Ink Design System)
- **Fluidity**: Framer Motion (Parallax, micro-interactions, layout transitions)
- **3D Engine**: Three.js (Procedural reef geometry and high-fidelity environment simulation)
- **State Management**: React Hooks + Context (Real-time reactivity)

### 2. Backend: Service Infrastructure
- **Server**: Node.js + Express (Proxying and security headers)
- **Intelligence**: Google Gemini (Natural Language Query Engine, Automated Research, AI Data Estimation)
- **Database**: Firebase Firestore (NoSQL, real-time sync for collaboration)
- **Auth**: Firebase Authentication (RBAC: Admin, Researcher, Guest)
- **Cache**: IndexedDB (Worker-based data caching for offline capability)

### 3. Media Pipeline
- **Video**: HLS.js for cinematic territorial audits.
- **Images**: AI-generated panoramas via DALL-E / Gemini integration.
- **Audio**: Procedural ambient soundscapes tied to coral health indices.

## DATA FLOW PATHS
1. **The Intelligence Loop**: World Bank/UN API → Verification Service → Firestore Cache → React UI.
2. **The Collaborative Loop**: User Action → usePresence Hook → Firestore Real-time Snapshot → All Peers.
3. **The Simulation Loop**: Policy State → useMetricPipeline → Derived Scenarios → ScenarioComparison UI.

## CRITICAL DEPENDENCIES
- **@google/genai**: Powers all autonomous reasoning.
- **firebase/firestore**: The high-speed state synchronization backbone.
- **framer-motion**: Manages the cinematic pacing of the user journey.

## FAILURE POINTS & MITIGATION
- **Rate Limiting**: World Bank APIs can be brittle; handled via internal retry logic with exponential backoff.
- **Offline Isolation**: Handled via the `/docs/pwa.md` strategy using service workers.
- **CORS Constraints**: All external data proxied or explicitly handled with 'cors' mode.
