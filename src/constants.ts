/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { EnvironmentType, Policy } from './types.ts';

export const ENVIRONMENTS: { id: EnvironmentType; label: string; depth: [number, number] }[] = [
  { id: 'coastal', label: 'Coastal City', depth: [0, 0.2] },
  { id: 'beach', label: 'Beach & Interface', depth: [0.2, 0.4] },
  { id: 'ocean', label: 'Open Ocean', depth: [0.4, 0.6] },
  { id: 'reef', label: 'Coral Reef', depth: [0.6, 0.8] },
  { id: 'consequences', label: 'Human Consequences', depth: [0.8, 1.0] },
];

export const INITIAL_POLICIES: Policy[] = [
  {
    id: 'wastewater',
    label: 'Wastewater Reuse Mandate',
    active: false,
    impacts: { runoff: -0.4, nutrients: -0.3, reefHealth: 0.2 },
  },
  {
    id: 'tourism',
    label: 'Tourism Capacity Caps',
    active: false,
    impacts: { physicalStress: -0.5, localEconomy: -0.2, reefHealth: 0.15 },
  },
  {
    id: 'traceability',
    label: 'Seafood Traceability',
    active: false,
    impacts: { overfishing: -0.6, biodiversity: 0.3, reefHealth: 0.25 },
  },
];

export const THEME = {
  colors: {
    ink: '#1A1A1A',
    paper: '#F5F2ED',
    accent: '#C2410C', // Coral (light theme value)
    stressed: '#D4A373', // Bleached/Sand
    healthy: '#2A9D8F', // Teal/Reef
  },
};
