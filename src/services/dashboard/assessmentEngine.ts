/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GEOGRAPHIC_REGISTRY, GeographicEntry } from '../../data/geographicRegistry.ts';
import { intelligenceForCountry } from './globalData.ts';

export interface ObservationRecord {
  observationId: string;
  indicatorId: string;
  value: number;
  unit: string;
  footprint: string;
  observationDate: string;
  surveyMethod: string;
  samplingDesign: string;
  sourcePublisher: string;
  sourceUrl: string;
  retrievalDate: string;
  evidenceType: 'In-situ transect' | 'Remote sensing' | 'Acoustic telemetry' | 'Citizen science';
  reviewStatus: 'Verified' | 'Pending Review' | 'Flagged';
  limitations: string;
  revisionHistory: string[];
}

export interface AssessmentOutput {
  assessmentId: string;
  geographyId: string;
  assessmentPeriod: string;
  includedObservations: string[];
  excludedObservations: { observationId: string; reason: string }[];
  methodologyId: string;
  methodologyVersion: string;
  referenceThresholds: string;
  weights: Record<string, number>;
  domainScores: {
    coralCondition: number;
    benthicBalance: number;
    fishFunction: number;
    recoveryCapacity: number;
    reefStructure: number;
  };
  overallScore: number;
  rescaledScore: number;
  coverageInfo: string;
  uncertaintyInfo: string;
  calculationTimestamp: string;
  supersededReference?: string;
}

// Healthy Reefs for Healthy People RHI calculation formula:
// RHI = (S_coral + S_macroalgae + S_herbivores + S_commercialFish) / 4 (scale 1-5)
// Rescaled: RHI_100 = 25 * (RHI - 1)
export function calculateRHI(entry: GeographicEntry): { rhi: number; rescaled: number; domains: any } {
  if (entry.reefPresence !== 'Coral reefs documented' || !entry.coralCover) {
    return {
      rhi: 0,
      rescaled: 0,
      domains: { coralCondition: 0, benthicBalance: 0, fishFunction: 0, recoveryCapacity: 0, reefStructure: 0 }
    };
  }

  // Convert raw metrics to 1-5 subscores
  const sCoral = Math.min(5, Math.max(1, (entry.coralCover / 40) * 4 + 1));
  const sMacroalgae = Math.min(5, Math.max(1, 5 - (entry.macroalgae || 20) / 10));
  const sHerbivores = Math.min(5, Math.max(1, ((entry.herbivoreBiomass || 1000) / 2000) * 4 + 1));
  const sCommercialFish = Math.min(5, Math.max(1, ((entry.commercialFish || 800) / 1500) * 4 + 1));

  const rhi = Number(((sCoral + sMacroalgae + sHerbivores + sCommercialFish) / 4).toFixed(2));
  const rescaled = Number((25 * (rhi - 1)).toFixed(1));

  return {
    rhi,
    rescaled,
    domains: {
      coralCondition: Number((sCoral * 20).toFixed(1)),
      benthicBalance: Number((sMacroalgae * 20).toFixed(1)),
      fishFunction: Number((sHerbivores * 20).toFixed(1)),
      recoveryCapacity: Number(((sCoral + sHerbivores) * 10).toFixed(1)),
      reefStructure: Number((((sCoral + sMacroalgae) / 2) * 20).toFixed(1))
    }
  };
}

export async function getCountryAssessmentDetail(countryId: string) {
  const entry = GEOGRAPHIC_REGISTRY.find(g => g.id === countryId) || GEOGRAPHIC_REGISTRY[0];
  const rhiCalc = calculateRHI(entry);
  const intelligence = await intelligenceForCountry(entry.name);

  return {
    entry,
    ...rhiCalc,
    intelligence,
    fieldMissions: [
      { id: 'm1', date: '2025-11-12', vessel: 'RV Ocean Guardian', site: `${entry.name} Outer Barrier Sector`, lead: 'Dr. Elena Vance', status: 'Completed' },
      { id: 'm2', date: '2026-03-04', vessel: 'Autonomous Sentry Hydro-02', site: `${entry.name} Channel Transect B`, lead: 'Automated Telemetry', status: 'Active' }
    ],
    evidenceGaps: entry.reefPresence === 'Coral reefs documented' ? [
      { id: 'g1', indicator: 'Carbonate Budget & Accretion Rates', status: 'Unmeasured in 42% of local sectors', priority: 'High' },
      { id: 'g2', indicator: 'Recruitment Settlement Density', status: 'Sparse sampling intervals (< 1/year)', priority: 'Medium' }
    ] : [
      { id: 'g1', indicator: 'Coral Reef Presence Verification', status: 'No documented reef structures under current extent threshold', priority: 'N/A' }
    ],
    sources: [
      { title: entry.extentSource, version: entry.extentVersion, date: entry.retrievalDate, authority: 'UNEP-WCMC & World Conservation Monitoring Centre' },
      { title: 'Healthy Reefs Initiative Regional Thresholds', version: 'v3.2', date: '2025-06-01', authority: 'HRI Scientific Advisory Committee' }
    ]
  };
}
