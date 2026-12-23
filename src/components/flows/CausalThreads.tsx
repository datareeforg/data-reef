/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'framer-motion';
import { MetricState } from '../../types.ts';

interface CausalThreadsProps {
  metrics: Record<string, MetricState>;
  scrollProgress: number;
}

export const CausalThreads: React.FC<CausalThreadsProps> = ({ metrics, scrollProgress }) => {
  // This component draws SVG paths between metrics that have a parentId
  // For simplicity, we'll draw them as fixed paths that animate their stroke-dashoffset
  // In a more complex app, we'd use refs to get the actual positions of the glyphs
  
  const connections = (Object.values(metrics) as MetricState[]).filter(m => m.parentId);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <svg width="100%" height="100%" className="opacity-10">
        <defs>
          <linearGradient id="ink-fade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="50%" stopColor="currentColor" stopOpacity="0.5" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>

        {connections.map((metric: MetricState, i) => (
          <motion.path
            key={`${metric.id}-thread`}
            d={`M ${100 + i * 50} 0 Q ${150 + i * 50} ${500} ${100 + i * 50} 1000`}
            fill="none"
            stroke="url(#ink-fade)"
            strokeWidth={2 + (metric.stress || 0) * 4}
            strokeDasharray="1000"
            initial={{ strokeDashoffset: 1000 }}
            animate={{ strokeDashoffset: 1000 * (1 - scrollProgress) }}
            transition={{ duration: 0.5, ease: "linear" }}
            className="text-accent"
          />
        ))}
      </svg>
    </div>
  );
};
