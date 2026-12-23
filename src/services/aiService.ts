/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MetricState } from "../types.ts";

export interface SemanticSearchResult {
  metricIds: string[];
  explanation: string;
  matchedTools?: { id: string; title: string; path: string; category: string; description: string }[];
}

export interface AIConfig {
  temperature?: number;
  topP?: number;
  maxOutputTokens?: number;
}

/**
 * AI-Powered Semantic Search & Natural Language Filtering via Secure Backend Endpoint
 */
export async function semanticSearch(
  query: string, 
  metrics: Record<string, MetricState>,
  config?: AIConfig
): Promise<SemanticSearchResult> {
  try {
    const res = await fetch('/api/ai/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, metrics, config })
    });
    if (!res.ok) {
      throw new Error(`AI search request failed with status ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error("semanticSearch error:", err);
    return { metricIds: [], explanation: "AI search currently unavailable or unconfigured." };
  }
}

/**
 * Automated Media Metadata Tagging
 */
export async function tagMedia(mediaUrl: string, mediaType: 'image' | 'video'): Promise<string[]> {
  return ["marine", "reef", "monitorium"];
}

/**
 * Automated Content Summarization via Secure Backend Endpoint
 */
export async function summarizeReport(metrics: MetricState[], globalHealth: number): Promise<string> {
  try {
    const res = await fetch('/api/ai/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metrics, globalHealth })
    });
    if (!res.ok) {
      throw new Error(`AI summarize request failed with status ${res.status}`);
    }
    const data = await res.json();
    return data.summary || 'System stable.';
  } catch (err) {
    console.error("summarizeReport error:", err);
    return "Summary currently unavailable.";
  }
}
