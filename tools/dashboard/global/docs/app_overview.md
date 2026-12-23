# Data Reef - Sustainability Intelligence System

## Overview

Data Reef is a verification-based sustainability intelligence dashboard designed specifically for Small Island Developing States (SIDS) and territories. The platform addresses the critical challenge of accurate, evidence-based sustainability reporting by implementing a strict "narrative engine discipline" that separates verified evidence from interpretation.

## Purpose

The application serves as a comprehensive sustainability intelligence system that:

1. **Aggregates Real Data**: Collects sustainability metrics from authoritative sources including government agencies, UN databases, and academic research
2. **Verifies Claims**: Implements rigorous audit trails to validate every data point against original sources
3. **Prevents Fabrication**: Refuses to generate estimates or proxy data, marking unavailable metrics explicitly
4. **Enables Comparison**: Allows side-by-side analysis across 29 UN SIDS locations
5. **Generates Reports**: Produces PDF reports with AI-powered explanations of sustainability trends

## Target Users

### Primary Users
- **Sustainability Officers**: Government officials responsible for SDG reporting and climate action planning
- **Policy Makers**: Leaders requiring evidence-based data for decision-making
- **NGOs & Development Organizations**: Groups working on sustainability projects in island communities
- **Researchers**: Academic and institutional researchers studying island sustainability

### Secondary Users
- **Citizens**: Community members seeking transparency in sustainability progress
- **Investors**: Organizations evaluating sustainability initiatives
- **International Organizations**: UN agencies and development banks monitoring progress

## Problems Solved

### 1. Data Verification Crisis
Island territories often lack centralized sustainability data or rely on outdated estimates. Data Reef solves this by implementing a dual-layer narrative engine:
- **Layer 1 (Evidence)**: System-verified metrics with direct source attribution
- **Layer 2 (Interpretation)**: Clearly separated analyst hypotheses that require explicit backing

### 2. Fabricated Metrics
Traditional dashboards often generate "estimated" or "modeled" data that lacks source verification. Data Reef explicitly rejects this approach, marking unavailable data as "missing" and providing deep research capabilities to locate actual sources.

### 3. Cross-Territory Comparison Gaps
SIDS face unique sustainability challenges but lack tools to compare progress. Data Reef enables instant comparison across 29 island locations covering Pacific, Atlantic, and Indian Ocean regions.

### 4. Reporting Burden
Generating sustainability reports is time-intensive. Data Reef automates this with:
- Customizable PDF exports
- AI-generated chart explanations
- Comprehensive audit trails
- Print-optimized layouts

## Core Workflows

### Workflow 1: Location Intelligence Discovery
1. User selects location from UN SIDS dropdown (29 options)
2. System fetches real-time sustainability data via AI research agent
3. Dashboard populates with verified metrics across 12 categories
4. User filters by category or SDG alignment
5. User explores individual metrics with full audit trails

### Workflow 2: Metric Deep Dive
1. User clicks on any metric card
2. Interactive chart displays trend or comparison data
3. User clicks "Trace Data" to view complete verification audit:
   - Original claim vs. verified evidence
   - Source hierarchy and direct URL
   - Audit reason and replacement action
   - Confidence score justification

### Workflow 3: PDF Report Generation
1. User opens PDF Report Builder modal
2. User selects metrics to include via checkboxes
3. User generates AI explanations for selected charts
4. System renders PDF preview with Data Reef branding
5. User exports multi-page PDF with:
   - Cover page with location and logo
   - Individual metric pages with charts
   - AI-generated analysis per metric
   - Best practices and recommendations

### Workflow 4: Missing Data Research
1. User encounters metric marked as "missing"
2. User clicks "Deep Research" button
3. AI research agent searches for:
   - Official government sources
   - UN databases
   - Academic research papers
4. System displays research findings with specific sources
5. User can manually verify and suggest data additions

## Platform Philosophy

Data Reef operates on three core principles:

### 1. Verification Over Estimation
The platform refuses to generate synthetic data. If a metric cannot be verified, it is explicitly marked as unavailable with an explanation of why data is missing. This builds trust through transparency rather than false precision.

### 2. Human-in-the-Loop
All metrics are audited through a combined system + human review process. The audit trail is preserved and accessible, showing the complete lineage from original claim to verified evidence.

### 3. Progressive Disclosure
Complex information is revealed through layers:
- Overview metrics on dashboard
- Detailed charts on hover
- Full audit trails on demand
- AI explanations generated on request

This prevents information overload while ensuring depth is available for expert users.

## Technical Foundation

Data Reef is built as a modern single-page application using:
- **Preact**: Lightweight React alternative for fast rendering
- **Tailwind CSS**: Utility-first styling with glassmorphism design
- **Chart.js**: Flexible charting library supporting 40+ visualization types
- **Websim AI**: Integrated language models for data research and report generation
- **ESM Modules**: Modern JavaScript with no bundler dependencies

The application runs entirely client-side with no backend infrastructure, making it highly portable and resilient.

## Future Vision

Data Reef aims to become the standard sustainability intelligence platform for all SIDS, expanding to include:
- Real-time data synchronization with government APIs
- Collaborative editing for multi-stakeholder reporting
- Predictive modeling for climate adaptation planning
- Mobile-first field data collection interfaces
- Integration with UN SDG reporting frameworks