# PWA: Progressive Web App Engine

## OVERVIEW
Data Reef is designed to be a "Territorial App-in-Pocket," providing offline-capable environmental monitoring for field researchers. This requires a robust PWA implementation using Vite PWA Plugin and Workbox.

## CURRENT STATUS
- [x] Basic manifest.json configuration
- [x] Service Worker registration (InjectManifest)
- [x] Icon set (192, 512, Maskable)
- [ ] Offline Geospatial Caching (Mapbox tiles)
- [ ] Push Notifications (Critical Bleaching Alerts)
- [ ] Background Sync for Field Annotations

## PWA IMPLEMENTATION PROMPTS

### PROMPT: Push Notifications
"Implement Web Push API integration for Data Reef. Create a notification system that triggers when systemic stress indices (e.g., SST Anomaly) exceed critical thresholds. Ensure VAPID key authentication and service worker listener for 'push' events."

### PROMPT: Offline Mapbox Data
"Configure Mapbox GL JS to use a persistent cache for map tiles. Update the service worker to intercept tile requests and serve from IndexedDB if offline. Implement a 'Download Region' feature for remote reef survey areas."

### PROMPT: Field Sync
"Enable Background Sync for the 'Field Annotations' feature. When a research user adds an annotation while offline, queue the Firestore write using the Sync API. Update the UI to show a 'Pending Sync' status for these items."

## HARDENING
- [ ] Apple 'Add to Home Screen' Prompt
- [ ] Screenshots in manifest.json for App Store-like feel
- [ ] Share Target API for sharing external environmental reports into the app
