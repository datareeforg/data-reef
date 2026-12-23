/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { useSafeScroll } from '../../utils/useSafeScroll.ts';

interface EnvironmentalBackgroundProps {
  isMetricActive?: boolean;
  theme?: 'light' | 'dark';
  turbidity?: number;
  algalBloom?: number;
}

export const EnvironmentalBackground: React.FC<EnvironmentalBackgroundProps> = ({ 
  isMetricActive = false,
  theme = 'light',
  turbidity = 0.4,
  algalBloom = 0.3
}) => {
  const { scrollYProgress } = useSafeScroll();
  
  // Transitions from warm paper to deep ocean blue
  // In dark mode, we start from a dark blue and go even deeper
  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.3, 0.6, 0.8, 1],
    theme === 'dark' 
      ? ['#0A192F', '#081426', '#060E1B', '#040811', '#020408'] // Dark Blue shades
      : ['#F5F2ED', '#E6E9E0', '#1A3A3A', '#0D1B1B', '#050A0A'] // Original transition
  );

  // Atmospheric/Transport animations
  const particulateOpacity = useTransform(scrollYProgress, [0, 0.4, 0.7, 1], [0.1, 0.3, 0.15, 0.05]);
  
  // Layer-specific cinematic effects
  const oceanLayerOpacity = useTransform(scrollYProgress, [0.3, 0.5, 0.7, 0.9], [0, 1, 1, 0]);
  const reefLayerOpacity = useTransform(scrollYProgress, [0.7, 0.85, 1], [0, 1, 1]);
  const blurAmount = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 2, 2, 0]);

  const accentColor = theme === 'dark' ? 'rgba(255, 127, 80, 0.1)' : 'rgba(90, 90, 64, 0.1)';
  const secondaryAccentColor = theme === 'dark' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(90, 90, 64, 0.05)';

  // Transport Currents (Visualized as subtle moving gradients)
  const primaryScale = useTransform(scrollYProgress, [0, 1], [1, 1.5]);
  const secondaryScale = useTransform(scrollYProgress, [0, 1], [1.2, 1.8]);

  // Dynamic Texture Colors based on data
  const turbidityColor = theme === 'dark' ? `rgba(139, 115, 85, ${turbidity * 0.2})` : `rgba(139, 115, 85, ${turbidity * 0.15})`;
  const bloomColor = theme === 'dark' ? `rgba(34, 197, 94, ${algalBloom * 0.15})` : `rgba(34, 197, 94, ${algalBloom * 0.1})`;

  return (
    <motion.div 
      style={{ backgroundColor, filter: `blur(${blurAmount}px)` }}
      animate={{
        scale: isMetricActive ? 0.95 : 1,
        opacity: isMetricActive ? 0.8 : 1,
      }}
      className="fixed inset-0 z-[-1] transition-all duration-1000"
    >
      {/* Paper Texture Overlay (Grain) */}
      
      {/* Watercolor Wash Effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-data/20 blur-[120px] rounded-full" />
        <div className="absolute top-[30%] -right-[20%] w-[70%] h-[50%] bg-data/10 blur-[100px] rounded-full delay-700" />
        <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[40%] bg-positive/15 blur-[120px] rounded-full delay-1000" />
      </div>

      {/* Dynamic Environmental Textures (Scholarly Ink Aesthetic) */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
        <filter id="handDrawn">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
        </filter>
        
        {/* Turbidity Texture (Silt/Sediment) */}
        <motion.rect
          width="100%"
          height="100%"
          fill={turbidityColor}
          filter="url(#handDrawn)"
          animate={{
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.05, 1]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        />

        {/* Algal Bloom Texture (Organic/Green) */}
        <motion.rect
          width="100%"
          height="100%"
          fill={bloomColor}
          filter="url(#handDrawn)"
          animate={{
            opacity: [0.2, 0.4, 0.2],
            x: [-10, 10, -10],
            y: [-5, 5, -5]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
      </svg>

      {/* Ocean Layer Cinematic Effect */}
      <motion.div 
        style={{ opacity: oceanLayerOpacity }}
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-data/5 to-transparent"
      />

      {/* Reef Layer Cinematic Effect */}
      <motion.div 
        style={{ opacity: reefLayerOpacity }}
        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-positive/10 via-transparent to-transparent"
      />
      
      {/* Illustrative Gradients */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-gradient-to-b from-transparent via-accent/5 to-transparent" />

      {/* Atmospheric particulates / Marine snow */}
      <motion.div 
        style={{ opacity: particulateOpacity }}
        className="absolute inset-0 pointer-events-none"
      >
        <svg width="100%" height="100%">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <motion.rect 
            width="100%" 
            height="100%" 
            filter="url(#noise)" 
            animate={{ x: [0, 10, 0], y: [0, 5, 0] }}
            transition={{ 
              duration: 10, 
              repeat: Infinity, 
              ease: "linear",
              times: [0, 0.5, 1]
            }}
          />
        </svg>
      </motion.div>

      {/* Transport Currents (Visualized as subtle moving gradients) */}
      <motion.div 
        className="absolute inset-0 z-[-1] opacity-20 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${accentColor} 0%, transparent 70%)`,
          scale: primaryScale
        }}
        animate={{ 
          x: [-20, 20, -20],
          y: [-10, 10, -10]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Secondary Current for Dark Mode */}
      {theme === 'dark' && (
        <motion.div 
          className="absolute inset-0 z-[-1] opacity-10 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 30% 70%, ${secondaryAccentColor} 0%, transparent 60%)`,
            scale: secondaryScale
          }}
          animate={{ 
            x: [20, -20, 20],
            y: [10, -10, 10]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </motion.div>
  );
};
