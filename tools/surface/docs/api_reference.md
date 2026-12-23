# The Surface - API Reference

## Core Classes

### AIEngine
The main artificial intelligence engine for processing geospatial queries.

#### Methods
- `processQuery(query: string): Promise<Results>` - Process natural language query
- `interpretQuery(query: string): Promise<Interpretation>` - Interpret user intent
- `matchDatasets(interpretation: object): Promise<Dataset[]>` - Find relevant datasets
- `composeLayers(interpretation: object, datasets: Dataset[]): Promise<GeoJSON>` - Generate spatial layers
- `generateInsights(query: string, results: Results): Promise<Insights>` - Generate insights
- `enhanceDataset(dataset: Dataset, interpretation: object): Promise<EnhancedDataset>` - Enrich dataset metadata

### MapController
Handles map visualization with multiple engine support.

#### Methods
- `initialize(): Promise<void>` - Initialize map engine
- `visualize(results: Results, onMarkerClick: Function): void` - Display results on map
- `flyToFeature(feature: GeoJSON): void` - Navigate to specific feature
- `attachCameraControls(): void` - Setup 3D camera controls
- `setMapboxFOV(map: MapboxMap, fov: number): void` - Set field of view

### ChartGenerator
Creates data visualizations with SDG-aware styling.

#### Methods
- `generate(prompt: string, id: string, context: object): Promise<ChartData>` - Generate chart
- `buildChartConfig(chartData: object): ChartConfig` - Build chart configuration
- `convertChartType(rawData: object, newType: string, analysis: string): Promise<object>` - Convert chart type
- `attachCanvasEnhancements(chart: Chart, chartConfig: object): void` - Add visual effects

### ModalManager
Manages all modal dialogs and popups.

#### Methods
- `openKeyPointModal(app: MapHatApp, keyPoint: string, index: number, results: Results): void` - Open key point modal
- `openSettingsModal(app: MapHatApp): void` - Open settings modal
- `openReportModal(app: MapHatApp, results: Results): void` - Open report modal
- `openDashboardModal(app: MapHatApp, location: string, topics: Topic[]): void` - Open dashboard modal

### TokenManager
Manages API tokens for external services.

#### Static Methods
- `get(key: string): string | null` - Get token value
- `set(key: string, value: string): void` - Set token value
- `remove(key: string): void` - Remove token
- `getAll(): object` - Get all tokens
- `hasMapboxToken(): boolean` - Check if Mapbox token exists

## Data Types

### Results
```typescript
interface Results {
  interpretation: Interpretation;
  datasets: Dataset[];
  layers: GeoJSON;
  insights: Insights;
}