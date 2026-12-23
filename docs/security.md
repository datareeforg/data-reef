# SECURITY MODEL: Data Reef Defense

## AUTHENTICATION
Users are authenticated via Firebase Auth (Google OAuth).
- **Verified Emails**: Critical roles (e.g., `jfarrow@datareef.org`) require `email_verified == true`.
- **Identity Integrity**: All writes must match the `request.auth.uid`.

## AUTHORIZATION (RBAC)
Implemented via Firestore Security Rules and `useAuth` profile state.

### Tiers:
1. **Admin**: Full access to all collections, user roles, and global settings.
2. **Researcher**: Read-write access to `annotations`, `scenarios`, and `presence`.
3. **Guest**: Default role. Read-only for `scenarios` and `users`. No write access to critical registries.

## DATA PROTECTION
- **CSP (Content Security Policy)**: Hardened in `server.ts` to allow specific API endpoints (World Bank, UN Stats, Firebase, Google Fonts).
- **Encryption**: All data in transit over HTTPS. Firestore data encrypted at rest by Google Cloud.
- **Rate Limiting**: Implemented in World Bank API fetchers to prevent source blocking.

## THREAT SURFACES
- **API Poisoning**: MITM attacks on external APIs. (Mitigated by HTTPS and Verification Service).
- **Identity Spoofing**: Managed by strict Firebase security rules that verify the UID in both the token and the data payload.
- **Data Exhaustion**: Large simulation states. (Mitigated by Firestore document limits and client-side pruning).
