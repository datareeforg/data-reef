# The Surface - Database Schema & Data Architecture

## Overview

The Surface uses a hybrid data architecture combining:
- **WebsimSocket Collections** for real-time collaboration and sharing
- **LocalStorage** for personal vault and settings
- **Firebase Concepts** (referenced but not implemented)

## WebsimSocket Collections

### shared_charts_v1
Stores published chart visualizations for sharing.

**Document Structure:**
```json
{
  "id": "string",              // Unique chart identifier
  "chartData": "object",      // Complete chart configuration
  "keyPoint": "string",         // Original query/key point
  "resultsContext": "object",     // Query context and interpretation
  "created_at": "timestamp",   // Creation timestamp
  "username": "string"          // Creator username
}