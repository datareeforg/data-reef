# Firestore Schema — Data Reef

Collections:
- metrics (docId: {country}-{indicator}-{year})
  - id: string
  - country: string
  - indicator: string
  - year: string
  - canonicalValue: number|string
  - confidenceScore: "High" | "Medium" | "Low"
  - scoreNumeric: number (0..1)
  - agreementPct: number
  - merkleRoot: string
  - rootHash: string
  - sources: array[ { source, value, year, raw, retrieved_at } ]
  - verification: object (full verification payload)
  - updatedAt: timestamp
  - createdAt: timestamp

- audit_logs (auto-id)
  - metricRef: string (path)
  - metricId: string
  - action: string
  - payload: object
  - timestamp: timestamp

- reports (docId: reportId)
  - id
  - title
  - createdBy
  - createdAt
  - storagePath
  - url (signed)
  - template
  - metricsIncluded: [metricId]
  - merkleRoot
  - rootHash
  - pdfHash: string
  - csvHash: string
  - signature: string

- users (uid)
  - email
  - displayName
  - role: admin|analyst|agent
  - createdAt

- research_queue (auto-id)
  - metricId: string
  - country: string
  - title: string
  - reason: string
  - payload: object
  - status: pending|in_progress|verified|flagged|failed
  - workerId: string
  - result: object
  - createdAt: timestamp
  - updatedAt: timestamp

Indexes:
- metrics: composite index on country + indicator + year
- audit_logs: index on metricId + timestamp
- research_queue: index on status + createdAt