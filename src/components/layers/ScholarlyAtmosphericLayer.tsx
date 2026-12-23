/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, useTransform } from 'framer-motion';
import { useSafeScroll } from '../../utils/useSafeScroll.ts';
import { Wind, Droplets, Waves, Activity, Eye, EyeOff, Layers, Info } from 'lucide-react';

interface ScholarlyAtmosphericLayerProps {
  theme?: 'light' | 'dark';
  turbidity?: number;
  algalBloom?: number;
  reefHealthIndex?: number;
}

export const ScholarlyAtmosphericLayer: React.FC<ScholarlyAtmosphericLayerProps> = ({
  theme = 'dark',
  turbidity = 0.4,
  algalBloom = 0.3,
  reefHealthIndex = 0.75
}) => {
  const { scrollYProgress } = useSafeScroll();
  const [activeLayers, setActiveLayers] = useState({
    wind: true,
    rainfall: true,
    currents: true,
    runoff: true,
    annotations: true
  });
  const [selectedAnnotation, setSelectedAnnotation] = useState<string | null>(null);
  const [hudOpen, setHudOpen] = useState(false);

  // Scroll-driven evolution of environmental dynamics
  const windSpeedMultiplier = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.8, 1.2]);
  const currentIntensity = useTransform(scrollYProgress, [0.2, 0.7, 1], [0.3, 0.9, 0.6]);
  const runoffFlowRate = useTransform(scrollYProgress, [0, 0.4, 0.8], [0.2, 0.8, 0.4]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.8, 1, 1, 0.7]);

  const toggleLayer = (layer: keyof typeof activeLayers) => {
    setActiveLayers(prev => ({ ...prev, [layer]: !prev.item }));
  };

  return (
    <motion.div 
      style={{ opacity: overlayOpacity }}
      className="absolute inset-0 pointer-events-none z-20 overflow-hidden font-sans"
    >
      {/* HUD Control & Legend for Scholarly Atmospheric & Transport Systems */}
      <div className="absolute top-24 right-6 pointer-events-auto z-30 hidden md:flex flex-col gap-2">
        <div className={`p-3 rounded-xl backdrop-blur-md border shadow-lg transition-all duration-300 ${
          theme === 'dark' 
            ? 'bg-surface/80 border-data/20 text-data' 
            : 'bg-surface/90 border-line/30 text-fg'
        }`}>
          <button
            type="button"
            onClick={() => setHudOpen(o => !o)}
            aria-expanded={hudOpen}
            className={`flex items-center justify-between gap-4 w-full text-left ${hudOpen ? 'mb-2 pb-2 border-b border-current/10' : ''}`}
          >
            <span className="flex items-center gap-2">
              <Layers size={14} className="opacity-70" />
              <span className="text-xs font-bold">{hudOpen ? 'Atmospheric & Transport Layers' : 'Layers'}</span>
            </span>
            <span className="font-mono text-xs opacity-60">{hudOpen ? 'Hide' : 'Show'}</span>
          </button>

          {hudOpen && (
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <button 
              onClick={() => setActiveLayers(p => ({ ...p, wind: !p.wind }))}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all ${
                activeLayers.wind ? 'bg-data/20 border-data/40 text-data' : 'opacity-40 border-current/20'
              }`}
            >
              <Wind size={12} />
              <span>Wind Patterns</span>
            </button>
            <button 
              onClick={() => setActiveLayers(p => ({ ...p, rainfall: !p.rainfall }))}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all ${
                activeLayers.rainfall ? 'bg-data/20 border-data/40 text-data' : 'opacity-40 border-current/20'
              }`}
            >
              <Droplets size={12} />
              <span>Rainfall Flux</span>
            </button>
            <button 
              onClick={() => setActiveLayers(p => ({ ...p, currents: !p.currents }))}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all ${
                activeLayers.currents ? 'bg-data/20 border-data/40 text-data' : 'opacity-40 border-current/20'
              }`}
            >
              <Waves size={12} />
              <span>Ocean Currents</span>
            </button>
            <button 
              onClick={() => setActiveLayers(p => ({ ...p, runoff: !p.runoff }))}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all ${
                activeLayers.runoff ? 'bg-warning/20 border-warning/40 text-warning' : 'opacity-40 border-current/20'
              }`}
            >
              <Activity size={12} />
              <span>Coastal Runoff</span>
            </button>
          </div>
          )}
        </div>
      </div>

      {/* SVG Canvas for Hand-Drawn Scholarly Ink Vectors & Animations */}
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          {/* Hand-drawn filter effect */}
          <filter id="scholarlyInkDistort" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
          </filter>

          {/* Gradient for Wind Streamlines */}
          <linearGradient id="windGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--color-data)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--color-data)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--color-data)" stopOpacity="0" />
          </linearGradient>

          {/* Gradient for Coastal Runoff */}
          <linearGradient id="runoffGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#0a97d9" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* 1. Atmospheric Wind Patterns */}
        {activeLayers.wind && (
          <g filter="url(#scholarlyInkDistort)" className="opacity-50">
            {[15, 30, 45, 60, 75].map((yPos, i) => (
              <motion.path
                key={`wind-${i}`}
                d={`M -100 ${yPos * 10} Q ${300 + i * 50} ${yPos * 10 - 40}, ${700 + i * 30} ${yPos * 10 + 20} T 2000 ${yPos * 10}`}
                fill="none"
                stroke="url(#windGradient)"
                strokeWidth={1.5}
                strokeDasharray="6 12"
                animate={{
                  x: [-200, 200],
                }}
                transition={{
                  duration: 8 + i * 2,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            ))}
          </g>
        )}

        {/* 2. Rainfall Streamlines (Scholarly Diagonal Hatching) */}
        {activeLayers.rainfall && (
          <g filter="url(#scholarlyInkDistort)" className="opacity-40">
            {Array.from({ length: 25 }).map((_, i) => {
              const startX = (i * 80) % window.innerWidth;
              const length = 40 + (i % 5) * 15;
              return (
                <motion.line
                  key={`rain-${i}`}
                  x1={startX}
                  y1={-50}
                  x2={startX - length}
                  y2={-50 + length * 2}
                  stroke="var(--color-data)"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                  animate={{
                    y: [0, window.innerHeight + 100],
                    x: [0, -50]
                  }}
                  transition={{
                    duration: 3 + (i % 4),
                    repeat: Infinity,
                    ease: "linear",
                    delay: (i * 0.2) % 3
                  }}
                />
              );
            })}
          </g>
        )}

        {/* 3. Ocean Currents (Benthic & Midwater Flow Vectors) */}
        {activeLayers.currents && (
          <g filter="url(#scholarlyInkDistort)" className="opacity-60">
            {[200, 400, 600, 800].map((yPos, i) => (
              <motion.path
                key={`current-${i}`}
                d={`M 0 ${yPos} C 500 ${yPos + 80}, 1000 ${yPos - 80}, 2000 ${yPos}`}
                fill="none"
                stroke={theme === 'dark' ? 'rgba(56, 189, 248, 0.3)' : 'rgba(26, 58, 58, 0.25)'}
                strokeWidth={2}
                strokeDasharray="12 18"
                animate={{
                  pathOffset: [0, 1]
                }}
                transition={{
                  duration: 15 + i * 5,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            ))}
          </g>
        )}

        {/* 4. Coastal Runoff & Sediment Plumes */}
        {activeLayers.runoff && (
          <g filter="url(#scholarlyInkDistort)" className="opacity-50">
            <motion.path
              d="M 150 0 Q 200 300, 350 700 T 500 1200"
              fill="none"
              stroke="url(#runoffGradient)"
              strokeWidth={Math.max(2, turbidity * 15)}
              strokeDasharray="8 8"
              animate={{
                opacity: [0.3, 0.7, 0.3]
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </g>
        )}
      </svg>

      {/* Scholarly Annotation Callouts & Data Overlays */}
      {activeLayers.annotations && (
        <div className="absolute inset-0 pointer-events-none hidden md:block">
          {/* Annotation 1: Atmospheric Pressure Gradient */}
          <div className="absolute top-[18%] left-[12%] pointer-events-auto">
            <div 
              onClick={() => setSelectedAnnotation('wind')}
              className={`group flex items-center gap-2 p-2.5 rounded-lg backdrop-blur-md border cursor-pointer transition-all shadow-sm ${
                theme === 'dark' 
                  ? 'bg-surface/80 border-data/30 text-data hover:border-data' 
                  : 'bg-surface/90 border-line/40 text-fg hover:border-line'
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-data" />
              <span className="font-sans text-xs tracking-wide font-semibold">Atmospheric Pressure Vector [1013 hPa]</span>
              <Info size={12} className="opacity-60 group-hover:opacity-100" />
            </div>
            {selectedAnnotation === 'wind' && (
              <div className="absolute mt-2 w-64 p-3 rounded-xl bg-surface/95 border border-data/40 text-data text-xs shadow-xl pointer-events-auto">
                <div className="flex justify-between items-center mb-1 font-mono text-xs text-data">
                  <span>METEOROLOGICAL FLUX</span>
                  <button onClick={() => setSelectedAnnotation(null)} className="hover:text-fg">×</button>
                </div>
                <p className="font-sans leading-relaxed font-semibold">
                  Trade wind velocity directly dictates surface evaporation rates and maritime sediment suspension along the coastal shelf.
                </p>
              </div>
            )}
          </div>

          {/* Annotation 2: Turbidity & Runoff Plume */}
          <div className="absolute top-[48%] left-[25%] pointer-events-auto">
            <div 
              onClick={() => setSelectedAnnotation('runoff')}
              className={`group flex items-center gap-2 p-2.5 rounded-lg backdrop-blur-md border cursor-pointer transition-all shadow-sm ${
                theme === 'dark' 
                  ? 'bg-surface/80 border-warning/30 text-warning hover:border-warning' 
                  : 'bg-surface/90 border-line/40 text-fg hover:border-line'
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-warning" />
              <span className="font-sans text-xs tracking-wide font-semibold">Terrestrial Silt Plume [Turbidity: {(turbidity * 100).toFixed(0)}%]</span>
              <Info size={12} className="opacity-60 group-hover:opacity-100" />
            </div>
            {selectedAnnotation === 'runoff' && (
              <div className="absolute mt-2 w-64 p-3 rounded-xl bg-surface/95 border border-warning/40 text-warning text-xs shadow-xl pointer-events-auto">
                <div className="flex justify-between items-center mb-1 font-mono text-xs text-warning">
                  <span>HYDROLOGICAL DISCHARGE</span>
                  <button onClick={() => setSelectedAnnotation(null)} className="hover:text-fg">×</button>
                </div>
                <p className="font-sans leading-relaxed font-semibold">
                  Agricultural runoff introduces high particulate loads, reducing light penetration into the benthic reef zones and accelerating algal competition.
                </p>
              </div>
            )}
          </div>

          {/* Annotation 3: Benthic Reef Health */}
          <div className="absolute bottom-[22%] right-[15%] pointer-events-auto">
            <div 
              onClick={() => setSelectedAnnotation('reef')}
              className={`group flex items-center gap-2 p-2.5 rounded-lg backdrop-blur-md border cursor-pointer transition-all shadow-sm ${
                theme === 'dark' 
                  ? 'bg-surface/80 border-positive/30 text-positive hover:border-positive' 
                  : 'bg-surface/90 border-line/40 text-fg hover:border-line'
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-positive" />
              <span className="font-sans text-xs tracking-wide font-semibold">Benthic Architecture [Health: {(reefHealthIndex * 100).toFixed(1)}%]</span>
              <Info size={12} className="opacity-60 group-hover:opacity-100" />
            </div>
            {selectedAnnotation === 'reef' && (
              <div className="absolute bottom-full mb-2 w-64 p-3 rounded-xl bg-surface/95 border border-positive/40 text-positive text-xs shadow-xl pointer-events-auto">
                <div className="flex justify-between items-center mb-1 font-mono text-xs text-positive">
                  <span>BIOLOGICAL RESILIENCE</span>
                  <button onClick={() => setSelectedAnnotation(null)} className="hover:text-fg">×</button>
                </div>
                <p className="font-sans leading-relaxed font-semibold">
                  Calculated calcification index remains stable under moderate current flushing, buffering against cumulative thermal stress.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};
