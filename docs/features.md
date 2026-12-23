# FEATURE INVENTORY: Data Reef

## ACTIVE FEATURES

### Feature: Territorial Parallax
Description: Cinematic depth using background, midground, and foreground layers.
Technology: Framer Motion `useTransform` + `scrollYProgress`.
User Benefit: High immersive engagement and spatial orientation.

#### Development Intelligence
- [x] Implemented
- [ ] Hardening: Add smooth easing to parallax transitions.
- [ ] Enhancement: Tie midground objects to environmental stressors (e.g., more silt at high turbidity).

### Feature: Scholarly Annotations
Description: Monospace field labels for biological and anthropogenic elements.
Technology: `EnvironmentalParallax` component with coordinate-based markers.
User Benefit: Educational depth and authoritative feel.

#### Development Intelligence
- [x] Implemented
- [ ] Hardening: Prevent annotation collisions on mobile viewports.
- [ ] Enhancement: Allow users to add their own annotations (linked to `PresenceOverlay`).

### Feature: Metric Pipeline
Description: Real-time data synthesis from WB, UN, and local simulations.
Technology: `useMetricPipeline` + `verification.ts`.
User Benefit: Evidence-based ecological awareness.

#### Development Intelligence
- [ ] Hardening: Implement cache-first strategy with IndexedDB.
- [ ] Enhancement: Add data versioning for historical comparison.

### Feature: Scenario Comparison
Description: Split-screen policy exploration and divergence mapping.
Technology: `ScenarioComparison.tsx`.
User Benefit: Understanding causal links between urban policy and reef health.

#### Development Intelligence
- [ ] Hardening: Optimize Three.js performance in side-by-side mode.
- [ ] Enhancement: Add "Shared Divergence" mode for collaborative planning.

### Feature: Search Agent
Description: Natural language querying of the ecological system state.
Technology: Gemini API (`gemini-3-flash-preview`).
User Benefit: Lowering the barrier to complex environmental data.

#### Development Intelligence
- [ ] Hardening: Improve context window efficiency by tokenizing system state.
- [ ] Enhancement: Multimodal search (e.g., "Summarize this chart").

## PROMPT GENERATION

### PROMPT: Parallax Hardening
"Optimize the EnvironmentalParallax component to use CSS-based transforms for smoother performance on mobile. Add a `ResizeObserver` to ensure annotations remain correctly positioned when the viewport changes."

### PROMPT: Collaborative Annotations
"Integrate the Scholarly Annotations feature with Firebase. When a user clicks an illustration, open an input to add a new annotation. Store this in a `/annotations` collection and broadcast to all peers using the usePresence system."
