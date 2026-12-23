/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { motion, useTransform, useSpring } from 'framer-motion';
import { useSafeScroll } from '../../utils/useSafeScroll.ts';

interface SystemStorylinesProps {
  progress: number;
  metrics: any;
}

export const SystemStorylines: React.FC<SystemStorylinesProps> = ({ progress, metrics }) => {
  const { scrollYProgress } = useSafeScroll();
  
  // Smooth out the scroll progress
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Urban Runoff Path (Land to Sea)
  // Mapping sections: Hero(0), City(0.2), Shoreline(0.4), Ocean(0.6), Reef(0.8)
  const runoffOpacity = useTransform(smoothProgress, [0.1, 0.2, 0.4], [0, 1, 0.2]);
  const runoffDash = useTransform(smoothProgress, [0.1, 0.3], [1000, 0]);
  
  // Sediment catching (Shoreline)
  const filterPulse = useTransform(smoothProgress, [0.3, 0.4, 0.5], [1, 1.5, 1]);
  const filterOpacity = useTransform(smoothProgress, [0.3, 0.4, 0.6], [0, 1, 0]);

  // Thermal Stress (Ocean to Reef)
  const heatWaveY = useTransform(smoothProgress, [0.5, 0.8], [-100, 500]);
  const heatOpacity = useTransform(smoothProgress, [0.5, 0.6, 0.8], [0, 0.4, 0]);

  // Generate some "hand-drawn" jitter for the runoff path
  const runoffPath = useMemo(() => {
    return "M 500,100 C 520,250 480,450 510,650 S 490,950 500,1200";
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[5] overflow-hidden">
      <svg width="100%" height="100%" viewBox="0 0 1000 1200" preserveAspectRatio="none" className="opacity-30">
        <defs>
          <filter id="hand-drawn">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" />
          </filter>
          
          <linearGradient id="runoff-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--color-ink)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--color-sdg-6)" stopOpacity="0.4" />
          </linearGradient>

          <radialGradient id="heat-glow">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.6" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Causal Link: Urban Runoff */}
        <motion.path
          d={runoffPath}
          stroke="url(#runoff-gradient)"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          filter="url(#hand-drawn)"
          style={{
            opacity: runoffOpacity,
            strokeDasharray: 1000,
            strokeDashoffset: runoffDash
          }}
        />
        <motion.text
          x="520"
          y="300"
          className="font-sans text-xs fill-fg dark:fill-data font-semibold"
          style={{ opacity: runoffOpacity }}
        >
          Nutrient Legacy
        </motion.text>

        {/* Shoreline Filter Points (Mangroves/Nature Infrastructure) */}
        {[300, 500, 700].map((x, i) => (
          <g key={`filter-group-${i}`}>
            <motion.circle
              cx={x}
              cy="450" // Shoreline section vertical
              r="15"
              fill="var(--color-sdg-15)"
              filter="url(#hand-drawn)"
              style={{
                opacity: filterOpacity,
                scale: filterPulse,
              }}
            />
            {i === 1 && (
              <motion.text
                x={x + 20}
                y="455"
                className="font-sans text-xs fill-sdg-15 font-semibold"
                style={{ opacity: filterOpacity }}
              >
                Nature Infrastructure / Biological Filter
              </motion.text>
            )}
          </g>
        ))}

        {/* Ocean Thermal Wave */}
        <motion.ellipse
          cx="500"
          cy={heatWaveY}
          rx="600"
          ry="150"
          fill="url(#heat-glow)"
          style={{
            opacity: heatOpacity,
            filter: "blur(40px)"
          }}
        />
        <motion.text
          x="100"
          y={heatWaveY}
          className="font-sans text-sm fill-accent font-semibold"
          style={{ 
            opacity: heatOpacity,
            y: useTransform(smoothProgress, [0.5, 0.8], [-80, 520])
          }}
        >
          Thermal Accumulation → System Stress
        </motion.text>

        {/* Sediment particles flowing down during runoff */}
        {metrics.stormwaterLoad?.value > 50 && (
          [...Array(10)].map((_, i) => (
            <motion.circle
              key={`particle-${i}`}
              r="2"
              fill="var(--color-ink)"
              initial={{ cx: 480 + Math.random() * 40, cy: 100 }}
              animate={{ 
                cy: 1200,
                cx: 480 + Math.random() * 40 + Math.sin(progress * 10) * 20
              }}
              transition={{ 
                duration: 5, 
                repeat: Infinity, 
                delay: i * 0.5,
                ease: "linear"
              }}
              style={{ opacity: runoffOpacity }}
            />
          ))
        )}
      </svg>
    </div>
  );
};
