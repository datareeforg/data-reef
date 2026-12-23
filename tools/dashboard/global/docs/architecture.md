# Data Reef Architecture

## System Overview

Data Reef is a client-side single-page application built with modern web standards. The architecture emphasizes simplicity, portability, and real-time data fetching through AI integration.

## Technology Stack

### Frontend Framework
- **Preact 10.19.6**: Lightweight React alternative (3KB vs 45KB)
- **HTM (Hyperscript Tagged Markup)**: JSX alternative using template literals
- **Preact Hooks**: State management with useState, useEffect, useRef

### UI & Styling
- **Tailwind CSS 3.x**: Utility-first CSS framework via CDN
- **Lucide Preact**: Icon library with 1000+ SVG icons
- **Custom Glassmorphism**: CSS variables for consistent glass panel effects

### Data Visualization
- **Chart.js 4.4.2**: Canvas-based charting library
- **40+ Chart Types**: Automatic mapping from custom types to Chart.js types
- **Responsive Design**: Dynamic sizing based on viewport

### AI Integration
- **Websim Chat API**: Language model for data research
- **Websim Image Generation**: On-demand image asset creation
- **JSON Mode**: Structured data extraction from LLM responses

### PDF Generation
- **jsPDF 2.5.1**: Client-side PDF creation
- **html2canvas 1.4.1**: DOM to canvas conversion for screenshots

## Application Structure