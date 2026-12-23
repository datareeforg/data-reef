/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { MetricState, Policy, DataConfidence, GlobalMetrics } from '../types.ts';
import { fetchAllSustainableMetrics, WB_INDICATORS } from '../lib/worldBank.ts';
import { fetchAllUNMetrics, UN_INDICATORS } from '../lib/unStat.ts';
import { verifyIndicator } from '../lib/verification.ts';
import { safeStringify } from '../utils/safeStringify.ts';

const INITIAL_POLICIES: Policy[] = [
  { id: 'water_tax', label: 'Urban Water Tax', active: false, impacts: { freshwaterWithdrawal: -0.2, povertyRate: 0.05 } },
  { id: 'marine_park', label: 'Marine Protected Area', active: false, impacts: { fishingPressure: -0.4, reefStress: -0.1, tourismPressure: 0.1 } },
  { id: 'tourism_cap', label: 'Tourism Volume Cap', active: false, impacts: { tourismIntensity: -0.3, freshwaterWithdrawal: -0.1, co2Emissions: -0.05 } },
  { id: 'runoff_filter', label: 'Bio-filtration Infrastructure', active: false, impacts: { stormwaterCapture: 0.5, nutrientLoad: -0.3 } },
  { id: 'sponge_city', label: 'Urban Permeability Mandate', active: false, impacts: { stormwaterLoad: -0.4, wastewaterQuality: 0.2 } },
];

const DEFAULT_METADATA = {
  temporalResolution: 'Real-time (15m)',
  spatialCoverage: 'Coastal Grid (1km)',
  latency: '< 2s',
  sourceAuthority: 'Marine Observatory Network',
  dataSource: 'Modeled using NOAA satellite data',
  lastVerified: '2026-03-22'
};

export function useMetricPipeline() {
  const [policies, setPolicies] = useState<Policy[]>(() => {
    const saved = localStorage.getItem('datareef_active_policies');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return INITIAL_POLICIES.map(p => {
          const match = parsed.find((savedP: any) => savedP.id === p.id);
          return match ? { ...p, active: match.active } : p;
        });
      } catch (e) {
        console.error('Failed to parse saved policies:', e);
      }
    }
    return INITIAL_POLICIES;
  });
  const [externalLoading, setExternalLoading] = useState(false);

  // Sync policies to localStorage
  useEffect(() => {
    localStorage.setItem('datareef_active_policies', safeStringify(policies.map(p => ({ id: p.id, active: p.active }))));
  }, [policies]);

  // Handle visibility change preservation loop (VER-1)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log('[VER-1] PWA came to foreground, restoring active policy parameters...');
        const saved = localStorage.getItem('datareef_active_policies');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            setPolicies(prev => prev.map(p => {
              const match = parsed.find((savedP: any) => savedP.id === p.id);
              return match ? { ...p, active: match.active } : p;
            }));
          } catch (e) {
            console.error('Failed to reload state on focus:', e);
          }
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // 1. URBAN PRODUCTION
  const baseMetrics: Record<string, MetricState> = useMemo(() => ({
    wastewaterQuality: { 
      id: 'wastewaterQuality', label: 'Wastewater Quality', value: 0.65, confidence: DataConfidence.MEASURED, 
      stress: 0.4, history: [0.6, 0.65, 0.7, 0.68, 0.72], symbol: 'filter', 
      sdg: 'SDG 6', esg: 'E', impact: 'Nutrient runoff → algal overgrowth',
      importance: 0.7,
      aiExplainer: 'Current trends show a 12% improvement in nitrogen removal efficiency due to recent bioreactor upgrades in the northern district.',
      metadata: {
        ...DEFAULT_METADATA,
        sourceAuthority: 'Municipal Water Authority',
        dataSource: 'Measured via in-situ sensors at treatment nodes',
        sdgDetails: {
          goal: 'Clean Water and Sanitation',
          target: '6.3: Improve water quality by reducing pollution.',
          indicator: '6.3.1: Proportion of domestic and industrial wastewater safely treated.'
        }
      },
      lifecycle: [
        { layer: 'Atmosphere', label: 'Urban Runoff', value: 0.8, description: 'Initial nutrient load from city streets.' },
        { layer: 'Ocean', label: 'Estuarine Mixing', value: 0.6, description: 'Dilution and biological uptake in coastal waters.' },
        { layer: 'Reef', label: 'Benthic Impact', value: 0.4, description: 'Final concentration reaching the coral structure.' }
      ]
    },
    co2Emissions: {
      id: 'co2Emissions', label: 'CO2 Intensity', value: 0.8, confidence: DataConfidence.MODELED,
      stress: 0.7, history: [0.75, 0.8, 0.82], symbol: 'wind', sdg: 'SDG 13', esg: 'E',
      impact: 'Atmospheric CO2 → Thermal stress'
    },
    povertyRate: {
      id: 'povertyRate', label: 'Poverty Rate', value: 0.4, confidence: DataConfidence.MODELED,
      stress: 0.5, history: [0.45, 0.4, 0.38], symbol: 'users', sdg: 'SDG 1', esg: 'S',
      impact: 'Economic vulnerability → Over-fishing pressure'
    },
    renewableEnergy: {
      id: 'renewableEnergy', label: 'Renewable Mix', value: 0.25, confidence: DataConfidence.MODELED,
      stress: 0.6, history: [0.2, 0.25, 0.28], symbol: 'sun', sdg: 'SDG 7', esg: 'E',
      impact: 'Clean energy → Reduced carbon legacy'
    },
    forestArea: {
      id: 'forestArea', label: 'Forest Cover', value: 0.55, confidence: DataConfidence.MODELED,
      stress: 0.4, history: [0.6, 0.55, 0.52], symbol: 'tree-pine', sdg: 'SDG 15', esg: 'E',
      impact: 'Watershed health → Sediment filtration'
    },
    stormwaterLoad: { 
      id: 'stormwaterLoad', label: 'Stormwater Load', value: 0.45, confidence: DataConfidence.MODELED, 
      stress: 0.6, history: [0.5, 0.45, 0.4], symbol: 'cloud-rain', metadata: DEFAULT_METADATA,
      sdg: 'SDG 11', esg: 'E', impact: 'Sediment → reduced light penetration'
    },
    industrialEffluent: { 
      id: 'industrialEffluent', label: 'Industrial Effluent', value: 0.72, confidence: DataConfidence.MEASURED, 
      stress: 0.8, history: [0.65, 0.72, 0.8], symbol: 'flask-conical', metadata: DEFAULT_METADATA,
      sdg: 'SDG 9', esg: 'E', impact: 'Heavy metals → reef toxicity'
    },
    emissions: { 
      id: 'emissions', label: 'Scope 1-3 Emissions', value: 0.78, confidence: DataConfidence.MEASURED, 
      stress: 0.6, history: [0.7, 0.78, 0.85], symbol: 'zap', metadata: DEFAULT_METADATA,
      sdg: 'SDG 13', esg: 'E', impact: 'Carbon emissions → ocean warming'
    },
    energyIntensity: { 
      id: 'energyIntensity', label: 'Energy Intensity', value: 0.68, confidence: DataConfidence.MODELED, 
      stress: 0.7, history: [0.6, 0.68, 0.75], symbol: 'activity', metadata: DEFAULT_METADATA,
      sdg: 'SDG 12', esg: 'E', impact: 'Energy mix → climate acceleration'
    },
    sanitationAccess: { 
      id: 'sanitationAccess', label: 'Sanitation Access', value: 0.85, confidence: DataConfidence.MEASURED, 
      stress: 0.2, history: [0.8, 0.85, 0.9], symbol: 'users', metadata: DEFAULT_METADATA,
      sdg: 'SDG 6', esg: 'S', impact: 'Untreated sewage → pathogen load'
    },
    zoningEnforcement: { 
      id: 'zoningEnforcement', label: 'Zoning Enforcement', value: 0.55, confidence: DataConfidence.MODELED, 
      stress: 0.5, history: [0.5, 0.55, 0.6], symbol: 'shield', metadata: DEFAULT_METADATA,
      sdg: 'SDG 11', esg: 'G', impact: 'Urban design → storm surge pulses'
    },
    freshwaterWithdrawal: {
      id: 'freshwaterWithdrawal', label: 'Freshwater Withdrawal', value: 0.75, confidence: DataConfidence.MEASURED,
      stress: 0.6, history: [0.65, 0.75, 0.82], symbol: 'droplets', metadata: DEFAULT_METADATA,
      sdg: 'SDG 6', esg: 'E', impact: 'Withdrawal → reduced groundwater pressure'
    },
    urbanWater: {
      id: 'urbanWater', label: 'Urban Water Use', value: 0.62, confidence: DataConfidence.MODELED,
      stress: 0.4, history: [0.55, 0.62, 0.68], symbol: 'home', metadata: DEFAULT_METADATA,
      sdg: 'SDG 6', esg: 'S', impact: 'Usage patterns → wastewater volume'
    }
  }), [DEFAULT_METADATA]);

  const [rawMetrics, setRawMetrics] = useState<Record<string, MetricState>>(baseMetrics);
  const hasFetched = useRef(false);

  const refreshExternalData = useCallback(async () => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    
    setExternalLoading(true);
    try {
      // 1. Fetch from independent sources
      await Promise.all([
        fetchAllSustainableMetrics('FJ'), // Fiji World Bank
        fetchAllUNMetrics('242')        // Fiji UN Stats
      ]);

      // 2. Cross-reference and Verify
      const resultCO2 = await verifyIndicator(WB_INDICATORS.CO2_EMISSIONS);
      const resultPoverty = await verifyIndicator(UN_INDICATORS.POVERTY_RATE);
      const resultRenewable = await verifyIndicator(WB_INDICATORS.RENEWABLE_ENERGY);
      const resultForest = await verifyIndicator(WB_INDICATORS.FOREST_AREA);

      setRawMetrics(prev => {
        const next = { ...prev };
        let changed = false;

        const updateIfChanged = (key: string, result: any) => {
          if (result.finalValue && prev[key].value !== result.finalValue) {
            next[key] = {
              ...prev[key],
              value: result.finalValue,
              confidence: result.confidence as any,
              metadata: { 
                ...prev[key].metadata, 
                lastVerified: new Date(result.lastVerified).toISOString(), 
                sourceAuthority: result.sources.join(', ') 
              } as any
            };
            changed = true;
          }
        };

        updateIfChanged('co2Emissions', resultCO2);
        updateIfChanged('povertyRate', resultPoverty);
        updateIfChanged('renewableEnergy', resultRenewable);
        updateIfChanged('forestArea', resultForest);

        return changed ? next : prev;
      });
    } catch (error) {
      console.error('Data verification layer failed:', error);
      hasFetched.current = false;
    } finally {
      setExternalLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshExternalData();
  }, [refreshExternalData]);

  const metrics = useMemo(() => {
    // Apply policies and supplemental metrics
    const newMetrics = { ...rawMetrics };
    
    policies.forEach(p => {
      if (p.active) {
        Object.entries(p.impacts).forEach(([metricId, impact]) => {
          if (newMetrics[metricId]) {
            newMetrics[metricId] = {
              ...newMetrics[metricId],
              value: Math.max(0, Math.min(1, newMetrics[metricId].value + impact))
            };
          }
        });
      }
    });

    // 2. SHORELINE PARADOX
    newMetrics['coastalErosion'] = {
      id: 'coastalErosion', label: 'Coastal Erosion Rate', 
      value: 0.42, confidence: DataConfidence.MEASURED, stress: 0.6, history: [0.35, 0.42, 0.5], symbol: 'waves', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Mangrove loss → sediment surge'
    };
    newMetrics['mangroveCover'] = {
      id: 'mangroveCover', label: 'Mangrove Cover', 
      value: 0.65, confidence: DataConfidence.MEASURED, stress: 0.3, history: [0.7, 0.65, 0.6], symbol: 'leaf', metadata: DEFAULT_METADATA,
      sdg: 'SDG 15', esg: 'E', impact: 'Loss of nursery habitats'
    };
    newMetrics['natureInfrastructure'] = {
      id: 'natureInfrastructure', label: 'Nature-based Infra', 
      value: 0.38, confidence: DataConfidence.MODELED, stress: 0.4, history: [0.3, 0.38, 0.45], symbol: 'mountain', metadata: DEFAULT_METADATA,
      sdg: 'SDG 11', esg: 'S', impact: 'Flood adaptation capacity'
    };
    newMetrics['sedimentation'] = {
      id: 'sedimentation', label: 'Sedimentation Rate',
      value: 0.58, confidence: DataConfidence.MEASURED, stress: 0.7, history: [0.4, 0.58, 0.72], symbol: 'layers', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Sediment → coral smothering'
    };

    // 3. THE OPEN PULSE
    newMetrics['sstAnomaly'] = {
      id: 'sstAnomaly', label: 'SST Anomaly', 
      value: 0.72, confidence: DataConfidence.MEASURED, stress: 0.8, history: [0.6, 0.72, 0.85], symbol: 'thermometer', metadata: DEFAULT_METADATA,
      sdg: 'SDG 13', esg: 'E', impact: 'Elevated temperature → bleaching'
    };
    newMetrics['oceanAcidity'] = {
      id: 'oceanAcidity', label: 'Ocean Acidification', 
      value: 0.68, confidence: DataConfidence.MEASURED, stress: 0.7, history: [0.6, 0.68, 0.75], symbol: 'droplets', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Acidification → reduced calcification'
    };
    newMetrics['oceanTurbidity'] = {
      id: 'oceanTurbidity', label: 'Ocean Turbidity',
      value: 0.45, confidence: DataConfidence.MODELED, stress: 0.5, history: [0.4, 0.45, 0.52], symbol: 'eye-off', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Turbidity → reduced light for photosynthesis'
    };
    newMetrics['algalBloom'] = {
      id: 'algalBloom', label: 'Algal Bloom Conc.',
      value: 0.32, confidence: DataConfidence.INFERRED, stress: 0.4, history: [0.25, 0.32, 0.4], symbol: 'leaf', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Algal blooms → oxygen depletion'
    };
    newMetrics['seaLevel'] = {
      id: 'seaLevel', label: 'Sea Level Rise',
      value: 0.28, confidence: DataConfidence.MEASURED, stress: 0.4, history: [0.2, 0.28, 0.35], symbol: 'trending-up', metadata: DEFAULT_METADATA,
      sdg: 'SDG 13', esg: 'E', impact: 'Sea level → habitat inundation'
    };

    // 4. LIVING LIBRARY
    newMetrics['coralCover'] = {
      id: 'coralCover', label: 'Live Coral Cover', 
      value: 0.35, confidence: DataConfidence.MEASURED, stress: 0.8, history: [0.45, 0.35, 0.25], symbol: 'grid', 
      metadata: { ...DEFAULT_METADATA, dataSource: 'Visual census and photogrammetry' },
      sdg: 'SDG 14', esg: 'E', impact: 'Biodiversity = resilience',
      importance: 0.9
    };
    newMetrics['fishBiomass'] = {
      id: 'fishBiomass', label: 'Reef Fish Biomass', 
      value: 0.52, confidence: DataConfidence.MEASURED, stress: 0.5, history: [0.6, 0.52, 0.45], symbol: 'anchor', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Fish grazing = algae control'
    };
    newMetrics['speciesRichness'] = {
      id: 'speciesRichness', label: 'Species Richness',
      value: 0.68, confidence: DataConfidence.MEASURED, stress: 0.4, history: [0.75, 0.68, 0.62], symbol: 'users', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Richness → functional redundancy'
    };
    newMetrics['ecosystemResilience'] = {
      id: 'ecosystemResilience', label: 'Ecosystem Resilience',
      value: 0.62, confidence: DataConfidence.MODELED, stress: 0.3, history: [0.65, 0.62, 0.58], symbol: 'shield', 
      metadata: { ...DEFAULT_METADATA, dataSource: 'Synthesized from benthic and pelagic indices' },
      sdg: 'SDG 14', esg: 'E', impact: 'Systemic capacity to absorb shocks',
      importance: 1.0,
      trend: 'falling'
    };

    // 5. THE LIVING REEF
    newMetrics['reefHealth'] = {
      id: 'reefHealth', label: 'Reef Health Index',
      value: 0.48, confidence: DataConfidence.INFERRED, stress: 0.6, history: [0.55, 0.48, 0.42], symbol: 'heart', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Overall metabolic state of the reef'
    };
    newMetrics['calcificationRate'] = {
      id: 'calcificationRate', label: 'Calcification Rate',
      value: 0.41, confidence: DataConfidence.MEASURED, stress: 0.7, history: [0.5, 0.41, 0.35], symbol: 'activity', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Rate of skeletal growth'
    };
    newMetrics['structuralComplexity'] = {
      id: 'structuralComplexity', label: 'Structural Complexity',
      value: 0.55, confidence: DataConfidence.MODELED, stress: 0.5, history: [0.6, 0.55, 0.48], symbol: 'box', metadata: DEFAULT_METADATA,
      sdg: 'SDG 14', esg: 'E', impact: 'Complexity → habitat variety'
    };

    // 6. THE HUMAN ECHO
    newMetrics['esgTransparency'] = {
      id: 'esgTransparency', label: 'ESG Transparency', 
      value: 0.58, confidence: DataConfidence.MODELED, stress: 0.4, history: [0.4, 0.58, 0.7], symbol: 'eye', metadata: DEFAULT_METADATA,
      sdg: 'SDG 17', esg: 'G', impact: 'Transparent ESG → better investment'
    };
    newMetrics['tourismPressure'] = {
      id: 'tourismPressure', label: 'Tourism Pressure', 
      value: 0.75, confidence: DataConfidence.MEASURED, stress: 0.6, history: [0.65, 0.75, 0.85], symbol: 'camera', metadata: DEFAULT_METADATA,
      sdg: 'SDG 12', esg: 'S', impact: 'Tourism mismanagement → anchor damage'
    };

    // Systemic Accountability
    const reefStressValue = (newMetrics.sstAnomaly.value * 0.4) + (newMetrics.oceanAcidity.value * 0.3) + (newMetrics.coastalErosion.value * 0.3);
    newMetrics['reefStress'] = {
      id: 'reefStress', label: 'Reef Stress Index', value: reefStressValue, confidence: DataConfidence.INFERRED, 
      stress: reefStressValue, history: [0.5, 0.68, 0.85], symbol: 'flame', 
      metadata: { ...DEFAULT_METADATA, dataSource: 'Algorithmic derivation from environmental flux' },
      sdg: 'SDG 14', esg: 'E',
      importance: 0.95
    };

    return newMetrics;
  }, [rawMetrics, policies]);

  const globalMetrics: GlobalMetrics = useMemo(() => {
    const reefStress = metrics.reefStress?.value || 0.5;
    const avgConfidence = (Object.values(metrics) as MetricState[]).reduce((acc, m) => {
      const confMap = { 
        [DataConfidence.VERIFIED]: 1.2, // Verified is better than measured
        [DataConfidence.MEASURED]: 1, 
        [DataConfidence.MODELED]: 0.7, 
        [DataConfidence.INFERRED]: 0.5, 
        [DataConfidence.CONFLICT]: 0.3,
        [DataConfidence.UNKNOWN]: 0.2 
      };
      return acc + (confMap[m.confidence] || 0.2);
    }, 0) / (Object.keys(metrics).length || 1);

    return {
      reefHealthIndex: 1 - reefStress,
      dataConfidenceIndex: Math.min(1, avgConfidence),
      cumulativePressure: reefStress,
      systemResilience: Math.max(0, Math.min(1, 1 - reefStress * 1.2))
    };
  }, [metrics]);

  const togglePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  return { metrics, policies, togglePolicy, setPolicies, globalMetrics, refreshExternalData, externalLoading };
}
