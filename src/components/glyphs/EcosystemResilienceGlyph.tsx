/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MetricState, DataConfidence } from '../../types.ts';
import { getThemeColor } from '../../constants/colors.ts';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface EcosystemResilienceGlyphProps {
  metric: MetricState;
  size?: number;
  onFocus?: (metric: MetricState) => void;
  className?: string;
}

export const EcosystemResilienceGlyph: React.FC<EcosystemResilienceGlyphProps> = ({ 
  metric, 
  size = 64, 
  onFocus, 
  className 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const themeColor = getThemeColor(metric, isDark);
  const accentColor = isDark ? '#38BDF8' : themeColor;

  const handleFocus = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDetail(!showDetail);
    onFocus?.(metric);
  };

  const TrendIcon = metric.trend === 'rising' ? TrendingUp : 
                    metric.trend === 'falling' ? TrendingDown : null;

  // Confidence halo properties
  const confidenceValue = metric.confidence === DataConfidence.MEASURED ? 0.95 : 
                         metric.confidence === DataConfidence.MODELED ? 0.75 : 0.45;

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.1 }}
      onClick={handleFocus}
      className={`relative cursor-pointer group ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" className="overflow-visible">
        <defs>
          <filter id="inkBleed">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" />
          </filter>
          {/* Paths for arced text */}
          <path id={`text-arc-top-${metric.id}`} d="M 10,50 A 40,40 0 1,1 90,50" fill="none" />
          <path id={`text-arc-bottom-${metric.id}`} d="M 10,50 A 40,40 0 1,0 90,50" fill="none" />
        </defs>

        {/* Arced Text */}
        <text className="text-xs font-bold fill-current opacity-60 group-hover:opacity-100 transition-opacity duration-500" style={{ fill: accentColor }}>
          <textPath href={`#text-arc-top-${metric.id}`} startOffset="50%" textAnchor="middle">
            {metric.label}
          </textPath>
        </text>
        <text className="text-xs font-bold fill-current opacity-60 group-hover:opacity-100 transition-opacity duration-500" style={{ fill: accentColor }}>
          <textPath href={`#text-arc-bottom-${metric.id}`} startOffset="50%" textAnchor="middle">
            {metric.id.toUpperCase()}
          </textPath>
        </text>

        {/* Confidence Halo (Hand-drawn feel) */}
        <motion.circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke={accentColor}
          strokeWidth="1"
          strokeDasharray="4 4"
          className="opacity-20"
          animate={{ rotate: 360, opacity: [0.1, 0.3, 0.1] }}
          transition={{ 
            rotate: { duration: 20, repeat: Infinity, ease: "linear" },
            opacity: { duration: 4, repeat: Infinity, ease: "easeInOut" }
          }}
          style={{ filter: 'url(#inkBleed)' }}
        />

        {/* Value Ring */}
        <motion.circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={accentColor}
          strokeWidth="4"
          strokeDasharray="263.8"
          strokeDashoffset={263.8 * (1 - metric.value)}
          strokeLinecap="round"
          className="opacity-60"
          animate={{ strokeDashoffset: 263.8 * (1 - metric.value) }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />

        {/* Core Symbol: Stylized Coral Structure */}
        <g filter="url(#inkBleed)" className="opacity-80">
          <motion.path
            d="M 50,80 
               C 50,80 45,60 45,50 
               C 45,40 35,35 30,30 
               M 50,80 
               C 50,80 55,65 55,55 
               C 55,45 65,40 70,35 
               M 50,65 
               C 50,65 50,45 50,35 
               C 50,25 45,20 40,15 
               M 50,55 
               C 50,55 55,45 60,40 
               C 65,35 65,25 60,20"
            fill="none"
            stroke={accentColor}
            strokeWidth="3"
            strokeLinecap="round"
            animate={{
              d: [
                "M 50,80 C 50,80 45,60 45,50 C 45,40 35,35 30,30 M 50,80 C 50,80 55,65 55,55 C 55,45 65,40 70,35 M 50,65 C 50,65 50,45 50,35 C 50,25 45,20 40,15 M 50,55 C 50,55 55,45 60,40 C 65,35 65,25 60,20",
                "M 50,80 C 50,80 46,61 46,51 C 46,41 36,36 31,31 M 50,80 C 50,80 54,64 54,54 C 54,44 64,39 69,34 M 50,65 C 50,65 51,46 51,36 C 51,26 46,21 41,16 M 50,55 C 50,55 54,46 59,41 C 64,36 64,26 59,21",
                "M 50,80 C 50,80 45,60 45,50 C 45,40 35,35 30,30 M 50,80 C 50,80 55,65 55,55 C 55,45 65,40 70,35 M 50,65 C 50,65 50,45 50,35 C 50,25 45,20 40,15 M 50,55 C 50,55 55,45 60,40 C 65,35 65,25 60,20"
              ]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
        </g>

        {/* Trend Indicator */}
        {TrendIcon && (
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="group-hover:opacity-100"
          >
            <foreignObject x="75" y="5" width="20" height="20">
              <div className="flex items-center justify-center" style={{ color: accentColor }}>
                <TrendIcon size={14} />
              </div>
            </foreignObject>
          </motion.g>
        )}
      </svg>

      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-tooltip pointer-events-none"
          >
            <div className="bg-surface/90 backdrop-blur-md scholarly-border rounded-lg p-3 shadow-xl min-w-[140px]">
              <div className="text-xs opacity-60 mb-1" style={{ color: accentColor }}>
                {metric.label}
              </div>
              <div className="flex justify-between items-end">
                <span className="text-xl font-sans font-semibold" style={{ color: accentColor }}>
                  {(metric.value * 100).toFixed(0)}%
                </span>
                <span className="text-xs tracking-tighter opacity-40 mb-1" style={{ color: accentColor }}>
                  Conf: {(confidenceValue * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
