Data Reef — Production Scaffold

What I added:
- Server-side connectors for World Bank and UN STAT
- Verification pipeline with SHA-256 + Merkle root generation
- Firestore helpers to persist metrics and audit logs
- Cloud Functions entrypoints for ingestion and server-side PDF generation (Puppeteer)
- Service worker + IndexedDB sync client helpers for offline-first support
- Security middleware (API key + HMAC signer)
- Firestore schema and deployment notes

Next steps to make this runnable:
- Populate environment variables (API_KEYS, UNSTAT_BASE, GCP project)
- Install server dependencies in functions folder and adapt Puppeteer binary selection for serverless
- Wire client to call "/api" functions (use requireApiKey or Firebase Auth)