/**
 * services/chartAI.js
 *
 * AI-assisted chart intelligence:
 * - suggestChartType(dataset) -> "line" | "choropleth" | "sankey" | ...
 * - suggestChartConfig(dataset, metric) -> { chartType, title, xLabel, yLabel, narrative }
 *
 * This module is browser-only and relies on window.websim.
 */

import { safeStringify } from '../utils.js';

const FALLBACK_TYPE = 'line';

/**
 * Normalize a dataset to a compact structure for prompting.
 */
function normalizeDataset(dataset = {}) {
    const safe = {};
    try {
        safe.sample = Array.isArray(dataset.data)
            ? dataset.data.slice(0, 50)
            : [];
        safe.fields = dataset.fields || Object.keys(safe.sample[0] || {});
        safe.meta = dataset.meta || {};
    } catch (_) {
        safe.sample = [];
        safe.fields = [];
        safe.meta = {};
    }
    return safe;
}

export async function suggestChartType(dataset = {}, metric = null) {
    const normalized = normalizeDataset(dataset);
    try {
        const completion = await window.websim.chat.completions.create({
            json: true,
            messages: [
                {
                    role: 'system',
                    content: `You are a senior data visualization architect.
Given a dataset description, suggest the single best chart type for an executive sustainability dashboard.

Allowed chart types:
- "line"
- "bar"
- "area"
- "sankey"
- "choropleth"
- "time-lapse"
- "forecast"
- "anomaly"

Respond ONLY with JSON:
{ "chartType": "line" | "bar" | "area" | "sankey" | "choropleth" | "time-lapse" | "forecast" | "anomaly" }`
                },
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: safeStringify({
                                metric: metric
                                    ? {
                                          id: metric.id,
                                          title: metric.title,
                                          category: metric.category,
                                          unit: metric.unit
                                      }
                                    : null,
                                dataset: normalized
                            })
                        }
                    ]
                }
            ]
        });

        const parsed = JSON.parse(completion.content);
        return parsed.chartType || FALLBACK_TYPE;
    } catch (err) {
        console.warn('suggestChartType failed, falling back to line:', err);
        return FALLBACK_TYPE;
    }
}

export async function suggestChartConfig(dataset = {}, metric = null) {
    const normalized = normalizeDataset(dataset);
    try {
        const completion = await window.websim.chat.completions.create({
            json: true,
            messages: [
                {
                    role: 'system',
                    content: `You are a sustainability visualization assistant.
Generate chart configuration hints for an executive dashboard.

Respond ONLY with JSON:
{
  "chartType": "line" | "bar" | "area" | "sankey" | "choropleth" | "time-lapse" | "forecast" | "anomaly",
  "title": "string",
  "xLabel": "string",
  "yLabel": "string",
  "narrative": "2-3 sentence human-readable explanation of what this chart shows and why it matters"
}`
                },
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: safeStringify({
                                metric: metric
                                    ? {
                                          id: metric.id,
                                          title: metric.title,
                                          category: metric.category,
                                          unit: metric.unit
                                      }
                                    : null,
                                dataset: normalized
                            })
                        }
                    ]
                }
            ]
        });

        const parsed = JSON.parse(completion.content);
        return {
            chartType: parsed.chartType || FALLBACK_TYPE,
            title: parsed.title || (metric ? metric.title : 'Sustainability Metric'),
            xLabel: parsed.xLabel || 'Time',
            yLabel: parsed.yLabel || (metric ? metric.unit || 'Value' : 'Value'),
            narrative: parsed.narrative || ''
        };
    } catch (err) {
        console.warn('suggestChartConfig failed, falling back:', err);
        return {
            chartType: FALLBACK_TYPE,
            title: metric ? metric.title : 'Sustainability Metric',
            xLabel: 'Time',
            yLabel: metric ? metric.unit || 'Value' : 'Value',
            narrative: ''
        };
    }
}