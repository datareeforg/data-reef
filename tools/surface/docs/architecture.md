# The Surface - System Architecture

## Frontend Framework

**Vanilla JavaScript ES6 Modules** - No framework dependencies for maximum compatibility and performance
- Modular architecture with single-responsibility classes
- ES6 imports/exports for clean dependency management
- Service Worker for offline functionality
- Progressive Web App capabilities

## Core Components

### AI Engine (`ai-engine.js`)
- Natural language query interpretation
- Dataset matching and scoring
- Layer composition with GeoJSON generation
- Insight summarization
- Dataset enhancement with quality scoring

### UI Renderer (`ui-renderer.js`)
- Dynamic DOM generation and updates
- Mobile-responsive layouts
- Footer panel with tabbed interface
- SDG-aware visual styling
- Loading states and error handling

### Map Controller (`map-controller.js`)
- Dual engine support (Mapbox GL / Google Maps 3D)
- Camera controls with pitch, bearing, zoom, FOV
- Interactive markers and popups
- 3D visualization capabilities
- Automatic engine selection based on tokens

### Chart Generator (`chart-generator.js`)
- 30+ chart types with SDG-aware palettes
- Canvas gradient enhancements
- Chart type conversion via AI
- Real-time data binding
- Export capabilities (PNG, PDF)

### Modal Manager (`modal-manager.js`)
- Key point analysis modals
- Settings and token management
- Report generation
- Dashboard creation
- PDF export functionality

### Event Handler (`event-handler.js`)
- User interaction management
- Example query generation
- Country and topic selection
- Mobile sidebar handling

### Token Manager (`TokenManager.js`)
- Local storage for API keys
- Support for OpenAI, Anthropic, Mapbox, Google
- Automatic map engine re-initialization
- Security through client-side storage

## Backend Architecture

### Firebase Integration
- **Authentication**: Client-side OAuth via API keys
- **Firestore**: Collections for shared data
- **Cloud Functions**: Not implemented (client-side only)
- **Storage**: Local browser storage with export

### Database Collections