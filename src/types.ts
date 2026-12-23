/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum DataConfidence {
  VERIFIED = 'verified', // Multi-source agreement
  MEASURED = 'measured', // Empirical footing
  MODELED = 'modeled',   // Simulated
  INFERRED = 'inferred', // Derived
  CONFLICT = 'conflict', // Multi-source disagreement
  UNKNOWN = 'unknown'    // High-uncertainty zones
}

export interface MetricMetadata {
  temporalResolution: string;
  spatialCoverage: string;
  latency: string;
  sourceAuthority: string;
  dataSource?: string; // Detailed origin description
  lastVerified: string;
  sdgDetails?: {
    goal: string;
    target: string;
    indicator: string;
  };
  bestPractices?: string[];
  examples?: { title: string; description: string }[];
  flashcards?: string[];
}

export interface LifecycleStep {
  layer: 'Atmosphere' | 'Ocean' | 'Reef';
  label: string;
  value: number;
  description: string;
}

export interface MetricState {
  id: string;
  label: string;
  value: number; // Normalized 0-1
  confidence: DataConfidence;
  stress: number; // 0-1
  history: number[];
  parentId?: string;
  symbol: string;
  metadata?: MetricMetadata;
  // Metabolic properties
  volume?: number;
  toxicity?: number;
  intensity?: number;
  completeness?: number;
  sdg?: string;
  esg?: 'E' | 'S' | 'G';
  layer?: string;
  impact?: string; // How it impacts coral reefs
  importance?: number; // 0-1, for visual scaling
  lifecycle?: LifecycleStep[];
  aiExplainer?: string;
  trend?: 'rising' | 'falling' | 'stable';
  notes?: string;
}

export interface Policy {
  id: string;
  label: string;
  active: boolean;
  impacts: { [metricId: string]: number };
  description?: string;
}

export interface GlobalMetrics {
  reefHealthIndex: number;
  dataConfidenceIndex: number;
  cumulativePressure: number;
  systemResilience: number;
}

export interface MetricPipeline {
  metrics: { [id: string]: MetricState };
  policies: Policy[];
  togglePolicy: (id: string) => void;
  setPolicies: (policies: Policy[]) => void;
}

export interface UserPreferences {
  theme?: 'light' | 'dark';
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  location?: string;
  title?: string;
  company?: string;
  bio?: string;
  role: 'Admin' | 'Researcher' | 'Guest';
  preferences?: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export type EnvironmentType = 'coastal' | 'beach' | 'ocean' | 'reef' | 'consequences';

export interface SystemState {
  scrollProgress: number; // 0.0 to 1.0
  activeLayer: EnvironmentType;
  metrics: Record<string, MetricState>;
  policies: Policy[];
  reefHealth: number;
  timeState: 'past' | 'present' | 'future';
}
