# Security Overview — Data Reef

This repo is a client-side prototype and currently relies on browser runtime and the Websim environment. The following security considerations and current state are documented.

Authentication & Authorization
- There is no user authentication in the codebase; the app runs publicly in-browser.
- websim APIs assume the embedding environment handles any identity.

Domain restrictions & CSP
- The project includes a Content-Security-Policy fragment in /http that limits script and connect hosts to the app origin, esm.sh and api.websim.com.
- img-src allows images from images.websim.com and api.websim.com.

API Security
- websim.chat calls are made from the client; in the production scenario, calls should be routed through a server to avoid exposing credentials.
- Rate limiting: not implemented for LLM calls; intelligenceForCountry caches results to reduce repeated calls.

Data validation
- LLM JSON responses are parsed directly; there is try/catch fallback in data.js but no strict JSON schema validation library.
- Inputs (country selection) are controlled via dropdown to minimize injection.

Export & File handling
- CSV/ PDF generation runs client-side; downloads are created via Blob and saved locally.
- html2canvas is used with useCORS to allow cross-origin images; ensure remote images are CORS-enabled.

Recommendations (not implemented)
- Add server-side proxy for LLM calls with API key management and rate limiting.
- Implement JSON schema validation (ajv) for LLM outputs.
- Add authentication (OAuth / Firebase Auth) for report saving and collaboration.
- Harden CSP and restrict allowed origins to trusted hosts.
- Add input sanitization and DOMPurify for any rendered markdown/html (comments note suggests using marked + DOMPurify).

Current risk level: Prototype — acceptable for demo but not production.