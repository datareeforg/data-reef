/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LifecycleStep } from '../../types.ts';
import { Cloud, Waves, Anchor, ArrowRight, Play, RotateCcw } from 'lucide-react';

interface MetricLifecycleVisualizerProps {
  steps: LifecycleStep[];
  historicalSteps?: LifecycleStep[]; // Missing: Historical Overlay
  accentColor?: string;
  stress?: number;
  confidence?: number;
  onIntervention?: (impact: number) => void; // Missing: Intervention Simulator
}

// Harden: React.memo on individual lifecycle nodes
const LifecycleNode = React.memo(({ 
  step, 
  stress, 
  accentColor, 
  opacity, 
  index,
  isHistorical = false
}: { 
  step: LifecycleStep, 
  stress: number, 
  accentColor: string, 
  opacity: number,
  index: number,
  isHistorical?: boolean
}) => {
  const getLayerIcon = (layer: 'Atmosphere' | 'Ocean' | 'Reef') => {
    switch (layer) {
      case 'Atmosphere': return <Cloud size={16} />;
      case 'Ocean': return <Waves size={16} />;
      case 'Reef': return <Anchor size={16} />;
    }
  };

  return (
    <motion.div 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: isHistorical ? 0.2 : 1 }}
      transition={{ delay: index * 0.2 }}
      className={`relative flex items-start gap-8 group ${isHistorical ? 'pointer-events-none' : ''}`}
    >
      {/* Layer Node */}
      <div 
        className="relative z-10 w-12 h-12 rounded-full bg-surface border flex items-center justify-center shadow-lg transition-all duration-500"
        style={{ 
          borderColor: stress > 0.7 ? 'rgba(244, 63, 94, 0.4)' : 'rgba(var(--accent-rgb), 0.1)',
          boxShadow: stress > 0.7 ? '0 0 15px rgba(244, 63, 94, 0.2)' : 'none'
        }}
      >
        <div className="text-muted group-hover:text-accent transition-colors">
          {getLayerIcon(step.layer)}
        </div>
        
        {/* Value Indicator */}
        <div 
          className="absolute -right-1 -bottom-1 w-5 h-5 rounded-full text-surface text-xs font-mono flex items-center justify-center border-2 border-surface transition-colors duration-500"
          style={{ 
            backgroundColor: stress > 0.7 ? 'var(--color-negative)' : accentColor,
          }}
        >
          {(step.value * 10).toFixed(0)}
        </div>
      </div>

      {/* Step Content */}
      {!isHistorical && (
        <div className="flex-1 space-y-1 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">{step.layer}</span>
            <ArrowRight size={10} className="text-muted" />
            <h4 className="text-sm text-accent">{step.label}</h4>
          </div>
          <p className="text-xs font-sans text-muted leading-relaxed font-semibold">
            {step.description}
          </p>
        </div>
      )}

      {/* Visual Cues for Inheritance/Weighting */}
      {!isHistorical && (
        <div className="hidden md:flex flex-col items-end gap-1 pt-2">
          <div className="w-16 h-1 bg-fg/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${step.value * 100}%` }}
              className="h-full transition-colors duration-500"
              style={{ backgroundColor: stress > 0.7 ? 'var(--color-negative)' : accentColor, opacity: opacity }}
            />
          </div>
          <span className="text-xs text-muted tracking-tighter">Weight: {step.value.toFixed(2)}</span>
        </div>
      )}
    </motion.div>
  );
});

export const MetricLifecycleVisualizer: React.FC<MetricLifecycleVisualizerProps> = ({ 
  steps, 
  historicalSteps,
  accentColor = 'var(--accent)',
  stress = 0.5,
  confidence = 0.8,
  onIntervention
}) => {
  const [interventionValue, setInterventionValue] = useState(0);

  // Secure: Validate LifecycleStep data structures
  const validatedSteps = useMemo(() => {
    return steps.filter(step => 
      step.layer && 
      typeof step.value === 'number' && 
      step.label && 
      step.description
    );
  }, [steps]);

  // Dynamic styling based on stress and confidence
  const lineThickness = 1 + stress * 4; // 1px to 5px
  const opacity = 0.3 + confidence * 0.7; // 0.3 to 1.0

  return (
    <div className="space-y-5 md:space-y-6 py-8">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3 text-muted">
          <Anchor size={16} />
          <span className="text-xs">Metric Lifecycle Propagation</span>
        </div>
        
        {/* Intervention Simulator UI */}
        {onIntervention && (
          <div className="flex items-center gap-4 bg-fg/5 px-4 py-2 rounded-full border border-line">
            <span className="text-xs text-muted">Intervention</span>
            <input 
              type="range" 
              min="-0.5" 
              max="0.5" 
              step="0.1" 
              value={interventionValue}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setInterventionValue(val);
                onIntervention(val);
              }}
              className="w-24 h-1 bg-accent/20 rounded-full appearance-none cursor-pointer accent-accent"
            />
            <button 
              onClick={() => {
                setInterventionValue(0);
                onIntervention(0);
              }}
              className="p-1 hover:bg-fg/10 rounded-full text-muted hover:text-accent transition-colors"
            >
              <RotateCcw size={10} />
            </button>
          </div>
        )}
      </div>

      <div className="relative flex flex-col gap-6 lg:gap-8">
        {/* Connection Line */}
        <div 
          className="absolute left-6 top-8 bottom-8 bg-gradient-to-b from-accent/20 via-accent/40 to-accent/20 transition-all duration-500" 
          style={{ 
            width: `${lineThickness}px`,
            opacity: opacity,
            transform: `translateX(-${lineThickness / 2}px)`
          }}
        >
          {/* Enhance: Flow Directionality Animations */}
          <motion.div 
            animate={{ y: ["0%", "100%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-transparent via-fg/40 to-transparent"
          />
        </div>

        {/* Historical Overlay (Ghosted) */}
        {historicalSteps && (
          <div className="absolute inset-0 pointer-events-none">
            {historicalSteps.map((step, i) => (
              <LifecycleNode 
                key={`hist-${i}`}
                step={step}
                stress={stress}
                accentColor={accentColor}
                opacity={opacity}
                index={i}
                isHistorical={true}
              />
            ))}
          </div>
        )}

        {validatedSteps.map((step, i) => (
          <LifecycleNode 
            key={i}
            step={step}
            stress={stress}
            accentColor={accentColor}
            opacity={opacity}
            index={i}
          />
        ))}
      </div>
    </div>
  );
};
