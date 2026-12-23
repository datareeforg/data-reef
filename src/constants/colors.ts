/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const getSDGColors = (sdg: string, isDark: boolean) => {
  const colors: Record<string, string> = {
    'SDG 1': '#E5243B', // No Poverty
    'SDG 2': '#DDA63A', // Zero Hunger
    'SDG 3': '#4C9F38', // Good Health
    'SDG 4': '#C5192D', // Education
    'SDG 5': '#FF3A21', // Gender Equality
    'SDG 6': '#26BDE2', // Clean Water
    'SDG 7': '#FCC30B', // Clean Energy
    'SDG 8': '#A21942', // Decent Work
    'SDG 9': '#FD6925', // Industry
    'SDG 10': '#DD1367', // Reduced Inequalities
    'SDG 11': '#FD9D24', // Sustainable Cities
    'SDG 12': '#BF8B2E', // Responsible Consumption
    'SDG 13': '#3F7E44', // Climate Action
    'SDG 14': isDark ? '#38BDF8' : '#0A97D9', // Life Below Water
    'SDG 15': '#56C02B', // Life on Land
    'SDG 16': '#00689D', // Peace & Justice
    'SDG 17': '#19486A', // Partnerships
  };
  const main = colors[sdg] || (isDark ? THEME_ACCENTS.coral : THEME_ACCENTS.coralLight);
  return { main, all: colors };
};

export const ESG_COLORS: Record<string, string> = {
  'E': '#10b981', // Emerald
  'S': '#3b82f6', // Blue
  'G': '#f59e0b', // Amber
};

// One brand in both themes: coral, darker on cream so it passes contrast
export const THEME_ACCENTS = {
  coral: '#FF7F50',
  coralLight: '#C2410C',
};

export const getThemeColor = (metric: any, isDark: boolean) => {
  if (metric?.sdg) {
    return getSDGColors(metric.sdg, isDark).main;
  }
  if (metric?.esg) {
    return ESG_COLORS[metric.esg] || (isDark ? THEME_ACCENTS.coral : THEME_ACCENTS.coralLight);
  }
  return isDark ? THEME_ACCENTS.coral : THEME_ACCENTS.coralLight;
};
