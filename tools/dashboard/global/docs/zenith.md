# Zenith Vision — The Ultimate Data Reef

Zenith version (top summary):
Data Reef evolves into a secure, collaborative, real-time sustainability intelligence platform for SIDS with deterministic provenance, multi-source verification, offline-capable field collection, and automated UN VNR generation — all accessible via web and mobile with enterprise-grade security and auditability.

Phases & checklist (self-updating sections)

Phase 1 — Core Integrations (simplest first)
- [ ] Integrate World Bank and UN STAT APIs for authoritative indicators (Missing features)
- [ ] Add Firestore persistence for metrics and audit logs (Hardening)
- [ ] Add basic Firebase Auth (Enhancement)

Phase 2 — Verification & Provenance
- [ ] Implement verification.js (3+ source validation) (Missing)
- [ ] Add JSON Schema validation and strict LLM output checks (Hardening)
- [ ] Add cryptographic hashing and Merkle-tree audit trails (Enhancement)

Phase 3 — Reports & Workflows
- [ ] Server-side PDF rendering with Puppeteer and signed URLs (Missing)
- [ ] Collaborative report editing (Websim records / Firestore) (Hardening)
- [ ] SDG VNR generation templates and export to Word/ODT (Enhancement)

Phase 4 — Offline & Field Data
- [ ] PWA with service worker + IndexedDB sync (Missing)
- [ ] Mobile data collection app with geotagged metrics (Hardening)
- [ ] Automated periodic sync & conflict resolution UI (Enhancement)

Phase 5 — Security & Scale
- [ ] API gateway with rate limiting + API keys (Missing)
- [ ] Server-side LLM proxy with quota controls (Hardening)
- [ ] Multi-region storage and backups (Enhancement)

For each checklist item above a corresponding implementation prompt should be added to prompts.md automatically when the item is created; this file seeds those prompts for the first items.

Notes:
This file is intended to be continuously rewritten as the project matures. The simplest integrations are listed first to provide incremental, testable gains.