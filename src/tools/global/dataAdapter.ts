/**
 * @file dataAdapter.ts
 * @description Data Reef Country Intelligence normalized contract and provider functions,
 * including CountryProfile, IndicatorObservation, EvidenceGap, and SourceRecord.
 */

export interface SourceRecord {
  id: string;
  title: string;
  publisher: string;
  url?: string;
  reliabilityScore: number; // 0 - 100
  publicationDate: string;
}

export interface IndicatorObservation {
  id: string;
  countryId: string;
  indicatorCode: string;
  name: string;
  category: 'watershed' | 'marine' | 'climate' | 'governance' | 'socioeconomic';
  value: number;
  unit: string;
  target?: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  year: number;
  confidence: 'High' | 'Medium' | 'Low';
  sources: SourceRecord[];
}

export interface EvidenceGap {
  id: string;
  countryId: string;
  indicatorCode?: string;
  title: string;
  description: string;
  severity: 'Critical' | 'Moderate' | 'Low';
  suggestedAction: string;
  dataSourceNeeded: string;
  status: 'Open' | 'Under Investigation' | 'Resolved';
  dateIdentified: string;
}

export interface CountryProfile {
  id: string;
  isoCode: string;
  name: string;
  region: string;
  watershedRiskScore: number; // 0 - 100
  reefHealthScore: number; // 0 - 100
  governanceScore: number; // 0 - 100
  lastAssessmentDate: string;
  status: 'Critical' | 'Vulnerable' | 'Stable' | 'Thriving';
  coordinates: [number, number]; // [lat, lng]
  observations: IndicatorObservation[];
  evidenceGaps: EvidenceGap[];
}

export interface CountryIntelligenceContract {
  country: CountryProfile;
  observations: IndicatorObservation[];
  evidenceGaps: EvidenceGap[];
}

export class DataAdapterRegistry {
  private static instance: DataAdapterRegistry;
  private cache: Map<string, CountryIntelligenceContract> = new Map();

  private constructor() {}

  public static getInstance(): DataAdapterRegistry {
    if (!DataAdapterRegistry.instance) {
      DataAdapterRegistry.instance = new DataAdapterRegistry();
    }
    return DataAdapterRegistry.instance;
  }

  public registerCountry(contract: CountryIntelligenceContract): void {
    this.cache.set(contract.country.isoCode.toUpperCase(), contract);
  }

  public getCountry(isoCode: string): CountryIntelligenceContract | undefined {
    return this.cache.get(isoCode.toUpperCase());
  }

  public getAllCountries(): CountryIntelligenceContract[] {
    return Array.from(this.cache.values());
  }

  public normalizeSource(raw: any): SourceRecord {
    return {
      id: raw.id || Math.random().toString(36).substring(7),
      title: raw.title || 'Global Marine Assessment Repository',
      publisher: raw.publisher || 'UNEP / WCMC',
      url: raw.url,
      reliabilityScore: typeof raw.reliabilityScore === 'number' ? raw.reliabilityScore : 85,
      publicationDate: raw.publicationDate || new Date().toISOString().split('T')[0],
    };
  }

  public normalizeObservation(raw: any): IndicatorObservation {
    return {
      id: raw.id || Math.random().toString(36).substring(7),
      countryId: raw.countryId || raw.country || 'UNKNOWN',
      indicatorCode: raw.indicatorCode || 'IND_01',
      name: raw.name || 'Watershed Runoff Index',
      category: raw.category || 'watershed',
      value: typeof raw.value === 'number' ? raw.value : 0,
      unit: raw.unit || '%',
      target: raw.target,
      trend: raw.trend || 'stable',
      year: raw.year || new Date().getFullYear(),
      confidence: raw.confidence || 'Medium',
      sources: Array.isArray(raw.sources) ? raw.sources.map((s: any) => this.normalizeSource(s)) : [this.normalizeSource({})],
    };
  }

  public normalizeEvidenceGap(raw: any): EvidenceGap {
    return {
      id: raw.id || Math.random().toString(36).substring(7),
      countryId: raw.countryId || 'UNKNOWN',
      indicatorCode: raw.indicatorCode,
      title: raw.title || 'Coastal Benthic Monitoring Deficiency',
      description: raw.description || 'Insufficient empirical transect data across deep reefs.',
      severity: raw.severity || 'Moderate',
      suggestedAction: raw.suggestedAction || 'Deploy automated acoustic telemetry and water sampling nodes.',
      dataSourceNeeded: raw.dataSourceNeeded || 'In-situ water chemistry & benthic surveys',
      status: raw.status || 'Open',
      dateIdentified: raw.dateIdentified || new Date().toISOString().split('T')[0],
    };
  }

  public normalizeCountryProfile(raw: any): CountryProfile {
    const observations = Array.isArray(raw.observations) ? raw.observations.map((o: any) => this.normalizeObservation(o)) : [];
    const evidenceGaps = Array.isArray(raw.evidenceGaps) ? raw.evidenceGaps.map((g: any) => this.normalizeEvidenceGap(g)) : [];
    return {
      id: raw.id || raw.isoCode || 'ID_UNKNOWN',
      isoCode: raw.isoCode || 'UNK',
      name: raw.name || 'Unknown Territory',
      region: raw.region || 'Global',
      watershedRiskScore: typeof raw.watershedRiskScore === 'number' ? raw.watershedRiskScore : 50,
      reefHealthScore: typeof raw.reefHealthScore === 'number' ? raw.reefHealthScore : 50,
      governanceScore: typeof raw.governanceScore === 'number' ? raw.governanceScore : 50,
      lastAssessmentDate: raw.lastAssessmentDate || new Date().toISOString().split('T')[0],
      status: raw.status || 'Stable',
      coordinates: Array.isArray(raw.coordinates) ? raw.coordinates : [0, 0],
      observations,
      evidenceGaps,
    };
  }
}

export const dataAdapter = DataAdapterRegistry.getInstance();

// Provider helper functions
export function fetchCountryIntelligence(isoCode: string): CountryIntelligenceContract | undefined {
  return dataAdapter.getCountry(isoCode);
}

export function listAllCountryIntelligences(): CountryIntelligenceContract[] {
  return dataAdapter.getAllCountries();
}

export function registerCountryIntelligence(contract: CountryIntelligenceContract): void {
  dataAdapter.registerCountry(contract);
}
