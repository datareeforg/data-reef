/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MetricGlyph } from '../glyphs/MetricGlyph.tsx';
import { getThemeColor } from '../../constants/colors.ts';
import { MetricState } from '../../types.ts';
import { ArrowRight, Info } from 'lucide-react';

interface MetricLifecycleProps {
  metricId: string;
  metrics: Record<string, MetricState>;
  onClose: () => void;
}

export const MetricLifecycle: React.FC<MetricLifecycleProps> = ({ metricId, metrics, onClose }) => {
  const metric = metrics[metricId];
  if (!metric) return null;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const accentColor = getThemeColor(metric, isDark);

  // Define lifecycle stages based on the metric
  const stages = [
    { layer: 'Atmosphere/Urban', label: 'Origin', metric: metrics['urbanWater'] || metric },
    { layer: 'Ocean/Transport', label: 'Transformation', metric: metrics['runoff'] || metric },
    { layer: 'Reef/Biological', label: 'Impact', metric: metrics['reefStress'] || metric },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-fg/40 backdrop-blur-md p-5 md:p-6"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-surface scholarly-border p-5 md:p-8 rounded-2xl max-w-5xl w-full shadow-2xl relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background Texture */}

        <div className="relative z-10">
          <div className="flex justify-between items-start mb-12">
            <div>
              <h3 className="text-4xl font-serif mb-2" style={{ color: accentColor }}>Metric Lifecycle: {metric.label}</h3>
              <p className="text-sm" style={{ color: `${accentColor}99` }}>Systemic Flow & Degradation</p>
            </div>
            <button onClick={onClose} className="text-muted hover:text-accent text-xs">Close [ESC]</button>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative">
            {/* Connection Lines */}
            <div className="absolute top-1/2 left-0 w-full h-px bg-fg/10 -translate-y-1/2 hidden md:block" />

            {stages.map((stage, idx) => (
              <div key={idx} className="flex flex-col items-center gap-6 relative z-10 w-full md:w-1/3">
                <div className="text-center">
                  <p className="text-xs text-muted tracking-tighter mb-1">{stage.layer}</p>
                  <p className="text-sm font-sans font-semibold">{stage.label}</p>
                </div>

                <div className="relative">
                  <div className="scale-125">
                    <MetricGlyph metric={stage.metric} />
                  </div>
                  
                  {/* Inheritance/Degradation Cues */}
                  {idx < stages.length - 1 && (
                    <div className="absolute -right-12 top-1/2 -translate-y-1/2 hidden md:block">
                      <motion.div 
                        animate={{ x: [0, 10, 0], opacity: [0.2, 0.5, 0.2] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{ color: accentColor }}
                      >
                        <ArrowRight size={24} />
                      </motion.div>
                      <p className="absolute top-8 left-1/2 -translate-x-1/2 text-xs whitespace-nowrap" style={{ color: `${accentColor}4d` }}>
                        {idx === 0 ? "Inheritance" : "Degradation"}
                      </p>
                    </div>
                  )}
                </div>

                <div className="text-center max-w-[200px]">
                  <p className="text-xs font-mono text-muted leading-relaxed">
                    {idx === 0 && "Initial measurement of human-driven resource pressure. High confidence, direct observation."}
                    {idx === 1 && "Metric transforms as it enters the hydrological cycle. Confidence degrades as transport variables compound."}
                    {idx === 2 && "Final biological stress state. The cumulative weight of all upstream inputs manifests here."}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 pt-8 border-t border-line flex items-start gap-4">
            <Info size={16} className="text-muted mt-1 shrink-0" />
            <p className="text-xs font-sans text-muted leading-relaxed font-semibold">
              * This lifecycle visualization represents the "Metric as Organism" principle. Data is not static; it inherits properties from upstream layers, degrades through uncertainty, and compounds into downstream consequences.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
