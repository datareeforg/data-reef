# DATABASE SCHEMA: Data Reef State Store

## COLLECTIONS

### Collection: `users`
Purpose: Identity and RBAC storage.
Document Structure:
- `uid`: string (Primary Key)
- `email`: string
- `displayName`: string
- `role`: enum ('Admin', 'Researcher', 'Guest')
- `createdAt`: timestamp

### Collection: `scenarios`
Purpose: Saved user simulations.
Document Structure:
- `userId`: string (Reference)
- `name`: string
- `policies`: list<string> (Policy IDs)
- `timeState`: enum ('present', 'future')
- `reefHealth`: number
- `createdAt`: timestamp

### Collection: `presence`
Purpose: Short-lived collaborative state.
Document Structure:
- `uid`: string
- `cursorX`: number
- `cursorY`: number
- `focusMetricId`: string | null
- `lastActive`: timestamp (TTL governed)

### Collection: `humanInTheLoopSignups`
Purpose: Lead capture for regional verification.
Document Structure:
- `userId`: Reference
- `email`: string
- `location`: string
- `status`: enum ('pending', 'approved')

### Collection: `annotations` (Proposed)
Purpose: Persistent field research notes.
Structure: Matches `Annotation` type in `EnvironmentalParallax.tsx`.

## DATA LIFECYCLE
- **Real-time**: `presence` and `scenarios` are synchronized via `onSnapshot`.
- **Latency**: <100ms for cursors; <2s for scenario updates.
- **Security**: Strict case-sensitive RBAC enforcement in `firestore.rules`.

## SECURITY RULES GROUND TRUTH
- Default deny: `match /{document=**} { allow read, write: if false; }`
- Admin override: `exists(...) && get(...).data.role == 'Admin'`
- Owner match: `request.auth.uid == userId`
