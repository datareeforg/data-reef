# Data Reef Agent Memory

## Purpose
This document serves as institutional memory for AI agents working on Data Reef. It contains design decisions, known limitations, optimization opportunities, and development conventions.

---

## Design Decisions

### 1. No Backend by Design
**Decision:** Client-side only, no server infrastructure  
**Rationale:**
- Eliminates hosting costs
- Instant deployment anywhere
- No database maintenance
- Privacy-first (no data stored)

**When to reconsider:** If user collaboration or persistent reports become core features

---

### 2. AI-First Data Strategy
**Decision:** Use AI research agent instead of manual data entry  
**Rationale:**
- Impossible to maintain 29 countries × 15 metrics manually
- AI can access most recent sources
- Enables rapid scaling to new locations

**Caveat:** Requires robust validation layer and human review

---

### 3. Glassmorphism UI Philosophy
**Decision:** Frosted glass aesthetic with dark ocean theme  
**Rationale:**
- Reduces eye strain for data-intensive work
- Modern, professional appearance
- Differentiates from typical dashboard tools

**Implementation note:** Uses CSS `backdrop-filter`, not supported in older browsers

---

### 4. Chart Type Abstraction
**Decision:** Custom chart type names mapped to Chart.js types  
**Rationale:**
- Domain-specific language (e.g., "kpi" instead of "bar")
- Future-proof (can swap Chart.js for another library)
- Supports 40+ types through single abstraction layer

**Mapping location:** `components.js` → `mapChartType()` function

---

### 5. No Authentication (Yet)
**Decision:** Public utility, no login required  
**Rationale:**
- All data is public sustainability metrics
- Reduces friction for first-time users
- Simplifies architecture

**Future:** Will need auth for saved reports, custom dashboards, collaboration

---

## Known Limitations

### 1. AI Data Quality Variability
**Problem:** AI sometimes returns estimates instead of verified data  
**Impact:** Medium - some metrics marked "Low confidence"  
**Mitigation:** Narrative engine discipline explicitly separates evidence from interpretation  
**Long-term fix:** Integrate World Bank API for verified official data

---

### 2. No Historical Data
**Problem:** Only shows latest year, no trend lines  
**Impact:** High - users can't see progress over time  
**Mitigation:** None currently  
**Long-term fix:** Add multi-year data fetching and trend visualization

---

### 3. Session-Only Cache
**Problem:** Data re-fetched on page reload  
**Impact:** Low - acceptable for prototype  
**Mitigation:** None currently  
**Long-term fix:** IndexedDB or backend database for persistence

---

### 4. Single User Experience
**Problem:** No collaboration, sharing, or multi-user editing  
**Impact:** Medium - limits team workflows  
**Mitigation:** CSV/PDF export for manual sharing  
**Long-term fix:** Websim records for real-time collaboration

---

### 5. Limited Accessibility
**Problem:** Charts not screen-reader friendly, no keyboard navigation  
**Impact:** High - excludes users with disabilities  
**Mitigation:** None currently  
**Long-term fix:** ARIA labels, keyboard controls, text alternatives

---

### 6. No Offline Mode
**Problem:** Requires internet connection  
**Impact:** Medium - unusable in field or low-connectivity areas  
**Mitigation:** None currently  
**Long-term fix:** Service worker + IndexedDB for PWA

---

## Optimization Opportunities

### Performance
1. **Lazy load charts:** Only render visible charts, virtualize scrolling
2. **Debounce country selection:** Wait 500ms before fetching to reduce API calls
3. **Web Workers:** Offload CSV generation and data parsing to worker threads
4. **Image optimization:** Compress logo files, use WebP format
5. **Code splitting:** Separate PDF builder into lazy-loaded module

### Data Quality
1. **Multi-source verification:** Require 2+ sources for "High" confidence
2. **Source freshness checking:** Automated weekly checks of source URLs
3. **Community validation:** Allow users to upvote/downvote accuracy
4. **Blockchain audit trail:** Immutable record of data changes
5. **Expert review workflow:** Flag metrics for manual verification

### User Experience
1. **Smart defaults:** Remember last selected country in localStorage
2. **Suggested metrics:** "People viewing Fiji also looked at..."
3. **Guided tours:** Interactive onboarding for first-time users
4. **Keyboard shortcuts:** Alt+1 for Cover, Alt+2 for Dashboard, etc.
5. **Search:** Full-text search across all metrics

---

## Development Conventions

### File Organization