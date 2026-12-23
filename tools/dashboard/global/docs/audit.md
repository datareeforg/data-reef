# Audit & Provenance System

## Philosophy
Data Reef separates **Evidence (Layer 1)** from **Interpretation (Layer 2)**. 

## Hashing Methodology
Every metric ingestion or update is cryptographically hashed via `sha256Hex` (simulated via `services/hash.js` logic on client). 
The resulting Root Hash is logged in the Audit Timeline.

## Verification Logic
1. System receives multi-source data (e.g. World Bank + UN Stat).
2. `services/verification.js` compares values, flags >10% variance.
3. If agreement is high, a "High" confidence score is minted.
4. Hash is generated reflecting metric ID, canonical value, and timestamp.
5. Record is pushed to the version timeline.

This creates a verifiable chain of custody for every metric shown on the dashboard.