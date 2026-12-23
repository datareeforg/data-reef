export interface Interpretation {
  intent: string;
  location: string;
  analysis_type: string;
  spatial_relationship: string;
  filters: {
    distance: number | null;
    properties: Record<string, any>;
  };
  required_datasets: string[];
  geometry_type: 'point' | 'line' | 'polygon' | 'raster';
}

export interface Dataset {
  id: string;
  name: string;
  type: string;
  coverage: string;
  tags: string[];
  description: string;
  relevance_score?: number;
  reasoning?: string;
}

export interface EnhancedDataset extends Dataset {
  enhanced_description: string;
  data_quality_score: number;
  methodology_brief: string;
  potential_correlations: string[];
  suggested_visualizations: string[];
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: {
    type: 'Point' | 'Polygon' | 'LineString';
    coordinates: any;
  };
  properties: {
    name: string;
    description: string;
    data_source: string;
    metrics: Record<string, any>;
    [key: string]: any;
  };
}

export interface GeoJSONLayer {
  type: 'FeatureCollection';
  metadata: {
    layer_name: string;
    created_by: string;
    analysis_type: string;
    coordinate_reference_system: string;
    spatial_extent: {
      min_lat: number;
      max_lat: number;
      min_lng: number;
      max_lng: number;
    };
  };
  features: GeoJSONFeature[];
}

export interface Insights {
  summary: string;
  key_points: string[];
  data_highlights: {
    feature_count: number;
    coverage_area: string;
    notable_patterns: string;
  };
}

export interface AnalysisResults {
  interpretation: Interpretation | null;
  datasets: Dataset[];
  layers: GeoJSONLayer;
  insights: Insights | null;
}

export interface CountryData {
  name: string;
  lat: number;
  lng: number;
  isSIDS?: boolean;
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string;
  borderWidth?: number;
  confidence?: string;
  [key: string]: any;
}

export interface RelatedSDG {
  number: number;
  name: string;
  relevance: string;
  palette?: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export interface ChartThreshold {
  value: number;
  label: string;
  color: string;
  style: 'dashed' | 'solid';
}

export interface ActionBox {
  bullets: { text: string; icon: 'shield' | 'wrench' | 'alert' }[];
}

export interface SubjectMatterExpert {
  name: string;
  expertise: string;
  contact: string;
  affiliation: string;
}

export interface ChartData {
  chartType: string;
  labels: string[];
  datasets: ChartDataset[];
  analysis: string;
  metric_tracking_description: string;
  improvement_strategies: string[];
  suggested_alternatives: { type: string; reason: string }[];
  subject_matter_experts: SubjectMatterExpert[];
  related_sdgs: RelatedSDG[];
  data_source_name: string;
  data_source_url: string;
  config?: any;
  rawData?: any;
  conversion_explanation?: string;
  // New properties for orchestration
  secondary_chart?: {
    type: string;
    why_it_helps: string;
    layout_hint: string;
  };
  thresholds?: ChartThreshold[];
  annotation_copy?: string;
  report_caption?: string;
  report_headline?: string;
  action_box?: ActionBox;
  accessibility_notes?: string;
  grid_layout_hints?: {
    is_full_width: boolean;
    importance: number;
  };
  fingerprint?: string;
  change_log?: { entry: string; timestamp: string }[];
}
