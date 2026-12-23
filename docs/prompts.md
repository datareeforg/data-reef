# PROMPTS: Execution Engine

### PROMPT: Collaborative Field Notes
"Integrate the Scholarly Annotations feature with Firebase. Create a new Firestore collection `annotations`. Update `EnvironmentalParallax.tsx` to include an `onAddAnnotation` callback. When the screen is clicked, if the user is a 'Researcher' or 'Admin', show a small text input. Save the annotation with `x`, `y`, `layer`, and `text`. Use `onSnapshot` to render these annotations in real-time across all user sessions."

### PROMPT: Offline Territory Sync
"Implement a service worker strategy using Workbox to cache World Bank and UN Stat API responses. Create a wrapper around `fetch` that checks IndexedDB (via `idb` library) before making network requests. Ensure the `hasFetched` ref in `useMetricPipeline` behaves correctly when returning cached data to avoid infinite loops."

### PROMPT: Volumetric Atmosphere
"Enhance the `EnvironmentalBackground.tsx` by adding a series of semi-transparent gradients that move slowly based on `scrollYProgress`. Use `motion` to animate the `opacity` and `blur` of these layers to simulate light scattering through deep water. Add a caustic light effect sub-layer using an SVG pattern with turbulence."

### PROMPT: Multi-Agent Simulation
"Create a new service `SimulationAgent.ts` using the Gemini API. This agent should take a set of active policy levers and simulate a 'debate' between three AI personas: The Conservationist, The Economic Minister, and The Urban Architect. Return a summary of the debate as part of the Scenario Comparison UI to provide depth to policy decisions."

### PROMPT: Unified Search Agent
"Update `SearchAgent.tsx` to perform proactive data fetching. When a user asks a question, first use Gemini to determine if external data (WB/UN) is needed. If so, call the relevant fetchers, update the system context, and then provide the final answer. This transforms the Search Agent from a system mirror into a research assistant."
