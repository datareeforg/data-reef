/**
 * services/chartEngine.js
 *
 * Shared chart configuration helpers for metric visualizations.
 * This module is UI-library agnostic and can be used from Chart.js, Recharts, or D3 adapters.
 */

import { getMetricPalette } from './colorSystem.js';

/**
 * Infer a high-level metric type from its category or title.
 */
export function inferMetricType(metric) {
    const text = `${metric.category || ''} ${metric.title || ''}`.toLowerCase();
    if (text.includes('gdp') || text.includes('income') || text.includes('tourism') || text.includes('economic')) {
        return 'economic';
    }
    if (text.includes('waste') || text.includes('water') || text.includes('emissions') || text.includes('climate') || text.includes('biodiversity') || text.includes('energy')) {
        return 'environmental';
    }
    if (text.includes('health') || text.includes('poverty') || text.includes('education') || text.includes('social') || text.includes('equity')) {
        return 'social';
    }
    if (text.includes('road') || text.includes('infrastructure') || text.includes('internet') || text.includes('sanitation') || text.includes('transport')) {
        return 'infrastructure';
    }
    if (text.includes('risk') || text.includes('hazard') || text.includes('disaster') || text.includes('alert')) {
        return 'risk';
    }
    return 'generic';
}

/**
 * Get a metric-aware color palette (primary, secondary, accent) for a given metric.
 */
export function getChartColorsForMetric(metric) {
    const type = inferMetricType(metric);
    return getMetricPalette(type);
}