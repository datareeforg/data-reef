/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { useZoom } from '../../contexts/ZoomContext.tsx';
import { MetricState, DataConfidence } from '../../types.ts';
import { getThemeColor } from '../../constants/colors.ts';
import { 
  Activity, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter,
  Wind,
  Users,
  Sun,
  TreePine,
  CloudRain,
  FlaskConical,
  Zap,
  Home,
  Shield,
  Droplets,
  Waves,
  Leaf,
  Mountain,
  Layers,
  Thermometer,
  EyeOff,
  TrendingUp,
  Grid,
  Anchor,
  Heart,
  Box,
  Eye,
  Camera
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<any>> = {
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Wind,
  Users,
  Sun,
  TreePine,
  CloudRain,
  FlaskConical,
  Zap,
  Home,
  Shield,
  Droplets,
  Waves,
  Leaf,
  Mountain,
  Layers,
  Thermometer,
  EyeOff,
  TrendingUp,
  Grid,
  Anchor,
  Heart,
  Box,
  Eye,
  Camera
};

interface MetricGlyphProps {
  metric: MetricState;
  size?: number;
  onFocus?: (metric: MetricState) => void;
  layer?: string; // To handle morphing across layers
  className?: string;
  isSelected?: boolean;
  onSelect?: (metric: MetricState) => void;
}

export const MetricGlyph: React.FC<MetricGlyphProps> = ({ 
  metric, size = 48, onFocus, layer, className, isSelected, onSelect 
}) => {
  // Secure: Runtime validation for malformed data
  if (!metric || typeof metric.value !== 'number' || !metric.id) {
    console.warn(`MetricGlyph received malformed metric data for ID: ${metric?.id}`);
    return null;
  }

  const [showDetail, setShowDetail] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Magnetic Hover Effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 20, stiffness: 150 };
  const translateX = useSpring(mouseX, springConfig);
  const translateY = useSpring(mouseY, springConfig);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;
    const distance = Math.sqrt(distanceX ** 2 + distanceY ** 2);

    if (distance < 50) {
      mouseX.set(distanceX * 0.4);
      mouseY.set(distanceY * 0.4);
    } else {
      mouseX.set(0);
      mouseY.set(0);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const symbolKey = metric.symbol.charAt(0).toUpperCase() + metric.symbol.slice(1);
  const Icon = ICON_MAP[symbolKey] || Activity;

  const { zoomIn } = useZoom();

  const handleFocus = (e: React.MouseEvent) => {
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    
    zoomIn({
      id: metric.id,
      title: metric.label,
      content: (
        <div className="space-y-6">
          <p>{metric.impact || "This indicator tracks systemic variability within the reef environment, helping researchers understand the interplay between anthropogenic pressures and biological responses."}</p>
          <div className="glass-card p-6 rounded-2xl border border-line">
            <h4 className="text-xs text-accent mb-4">Historical Data Trend</h4>
            <div className="h-24 flex items-end gap-1">
              {[0.4, 0.6, 0.5, 0.8, 0.7, 0.9, 0.85].map((h, i) => (
                <div key={i} className="flex-1 bg-accent/20 rounded-t-sm" style={{ height: `${h * 100}%` }} />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <span className="block text-xs opacity-40">Methodology Source</span>
            <p className="text-sm">{metric.metadata?.sourceAuthority || "Compiled sensor network v6.3"}</p>
          </div>
        </div>
      ),
      element: containerRef.current,
      coord: rect ? { 
        x: rect.left + rect.width / 2 - window.innerWidth / 2, 
        y: rect.top + rect.height / 2 - window.innerHeight / 2 
      } : undefined
    });

    if (onFocus) {
      onFocus(metric);
    } else {
      setShowDetail(!showDetail);
    }
    onSelect?.(metric);
  };

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const themeColor = getThemeColor(metric, isDark);
  const stressedHEX = '#EF4444'; // Red-500
  const dynamicColor = `color-mix(in srgb, ${themeColor}, ${stressedHEX} ${metric.stress * 100}%)`;
  
  // Specific override for SDG 14 in dark mode
  const isSDG14 = metric.sdg === 'SDG 14';
  const accentColor = dynamicColor;
  const iconColor = dynamicColor;

  // Morphing logic based on layer
  const getLayerStyles = () => {
    switch (layer) {
      case 'city': return { filter: 'drop-shadow(0 0 3px rgba(255,100,0,0.4))', strokeWidth: 3 };
      case 'ocean': return { filter: 'drop-shadow(0 0 5px rgba(0,100,255,0.5))', strokeWidth: 2.5 };
      case 'reef': return { filter: 'drop-shadow(0 0 8px rgba(0,255,200,0.6))', strokeWidth: 3.5 };
      default: return { filter: 'none', strokeWidth: 2.5 };
    }
  };

  const layerStyles = getLayerStyles();
  
  // Haptic Feedback Logic
  const triggerHaptic = () => {
    if ('vibrate' in navigator) {
      // Frequency matches stress: pulse duration is smaller for higher stress
      // We use a pattern: [vibration, pause]
      const intensity = Math.floor(metric.stress * 100);
      navigator.vibrate([intensity, 50]);
    }
  };

  // Color Bleeding Logic: Blue (Cool) -> Red (Warning)
  // themeColor is usually blue/teal-ish. We interpolate to red as stress increases.
  const baseHEX = getThemeColor(metric, isDark);
  
  // Custom interpolate function for colors (simple lerp)
  const interpolateColor = (color1: string, color2: string, factor: number) => {
    const r1 = parseInt(color1.substring(1, 4), 16); // Placeholder logic, mapping correctly:
    if (factor < 0.1) return color1;
    // We'll use CSS custom properties or dynamic strings for reliability
    return `color-mix(in srgb, ${color1}, ${color2} ${factor * 100}%)`;
  };

  // Breathing rate based on systemic stress
  const pulseDuration = 1.5 / (0.5 + metric.stress);
  
  // Confidence visualization: feathered edges for modeled/inferred data
  const filterId = `feather-${metric.id}`;
  // Uncertainty mapping: scale blur proportionally
  const getUncertaintyFactor = () => {
    switch(metric.confidence) {
      case DataConfidence.MEASURED: return 0;
      case DataConfidence.VERIFIED: return 0;
      case DataConfidence.MODELED: return 1.5;
      case DataConfidence.INFERRED: return 3.5;
      case DataConfidence.CONFLICT: return 5.0;
      case DataConfidence.UNKNOWN: return 8.0;
      default: return 0;
    }
  };
  
  const blurAmount = getUncertaintyFactor() * (window.innerWidth < 768 ? 0.5 : 1);

  // Trend indicator logic
  const TrendIcon = metric.trend === 'rising' ? ArrowUpRight : 
                    metric.trend === 'falling' ? ArrowDownRight : null;

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        setIsHovered(true);
        triggerHaptic();
      }}
      onMouseLeave={handleMouseLeave}
      whileHover={{ scale: 1.2 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleFocus}
      className={`relative cursor-pointer group ${className || ''}`}
      style={{ 
        width: size, 
        height: size,
        x: translateX,
        y: translateY
      }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" className="overflow-visible">
        <defs>
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation={blurAmount} />
          </filter>
          {/* Paths for arced text */}
          <path id={`text-arc-top-${metric.id}`} d="M 10,50 A 40,40 0 1,1 90,50" fill="none" />
          <path id={`text-arc-bottom-${metric.id}`} d="M 10,50 A 40,40 0 1,0 90,50" fill="none" />
        </defs>

        {/* Arced Text Wrapper */}
        <text className="text-xs font-black fill-current opacity-80 group-hover:opacity-100 transition-opacity duration-500" style={{ fill: accentColor }}>
          <textPath href={`#text-arc-top-${metric.id}`} startOffset="50%" textAnchor="middle">
            {metric.label}
          </textPath>
        </text>
        <text className="text-xs font-bold fill-current opacity-40 group-hover:opacity-100 transition-opacity duration-500" style={{ fill: accentColor }}>
          <textPath href={`#text-arc-bottom-${metric.id}`} startOffset="50%" textAnchor="middle">
            {metric.id.toUpperCase()}
          </textPath>
        </text>

        {/* Flow Connectors (Causality) */}
        <motion.path
          d="M 50,0 L 50,-20 M 100,50 L 120,50 M 50,100 L 50,120 M 0,50 L -20,50"
          stroke={accentColor}
          strokeWidth="2.5"
          className="opacity-0 group-hover:opacity-60 transition-opacity"
          fill="none"
        />

        {/* Confidence Halo */}
        <motion.circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke={accentColor}
          strokeWidth={layerStyles.strokeWidth * 1.5}
          strokeDasharray="6 6"
          className="opacity-30 group-hover:opacity-80 transition-opacity"
          animate={{ rotate: 360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          style={{ filter: layerStyles.filter }}
        />

        {/* Value Ring (Normalized Magnitude) */}
        <motion.circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={accentColor}
          strokeWidth="12"
          strokeDasharray="263.8"
          strokeDashoffset={263.8 * (1 - metric.value)}
          strokeLinecap="round"
          animate={{ 
            strokeDashoffset: 263.8 * (1 - metric.value),
            opacity: [0.5, 0.9, 0.5],
            scale: [1, 1.02, 1]
          }}
          transition={{ 
            strokeDashoffset: { duration: 1.5 },
            opacity: { duration: pulseDuration, repeat: Infinity, ease: "easeInOut" },
            scale: { duration: pulseDuration, repeat: Infinity, ease: "easeInOut" }
          }}
        />

        {/* Core Semantic Symbol */}
        <g filter={`url(#${filterId})`}>
          <foreignObject x="20" y="20" width="60" height="60">
            <motion.div 
              className="w-full h-full flex items-center justify-center relative" 
              style={{ color: iconColor }}
              whileHover={{ scale: 1.3, rotate: 12 }}
              whileFocus={{ scale: 1.3, rotate: 12 }}
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 2, 0, -2, 0],
                opacity: [0.8, 1, 0.8]
              }}
              transition={{
                scale: { duration: pulseDuration, repeat: Infinity, ease: "easeInOut" },
                rotate: { duration: pulseDuration * 2, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: pulseDuration, repeat: Infinity, ease: "easeInOut" }
              }}
            >
              <Icon size={size * 0.6} strokeWidth={layerStyles.strokeWidth * 2.5} />
              
              {/* Mini-Sparkline Trend */}
              {metric.history && metric.history.length > 1 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40 group-hover:opacity-100 transition-opacity">
                  <svg width="40" height="20" viewBox="0 0 40 20" className="overflow-visible">
                    <path
                      d={`M ${metric.history.map((v, i) => `${(i / (metric.history.length - 1)) * 40},${20 - v * 20}`).join(' L ')}`}
                      fill="none"
                      stroke={accentColor}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </motion.div>
          </foreignObject>
        </g>

        {/* Comparison Selection Indicator */}
        {isSelected && (
          <motion.circle
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            cx="50"
            cy="50"
            r="48"
            fill="none"
            stroke={accentColor}
            strokeWidth="4"
            strokeDasharray="4 4"
          />
        )}

        {/* Trend Indicator */}
        {TrendIcon && (
          <motion.g
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="group-hover:opacity-100 transition-opacity"
          >
            <foreignObject x="70" y="0" width="30" height="30">
              <div className="flex items-center justify-center text-accent dark:text-data">
                <motion.div
                  animate={metric.trend === 'rising' ? { y: [-2, 2, -2] } : { y: [2, -2, 2] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <TrendIcon size={12} />
                </motion.div>
              </div>
            </foreignObject>
          </motion.g>
        )}
      </svg>

      {/* Detail reveal on focus/hover */}
      {/* Hover Tooltip */}
      <AnimatePresence>
        {isHovered && !showDetail && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-tooltip pointer-events-none"
          >
            <div className="bg-surface/90 backdrop-blur-md scholarly-border rounded-lg p-2 shadow-xl min-w-[120px]">
              <div className="text-xs opacity-60 mb-1" style={{ color: accentColor }}>
                {metric.label}
              </div>
              <div className="flex justify-between items-end gap-4">
                <span className="text-lg font-sans font-semibold" style={{ color: accentColor }}>
                  {(metric.value * 100).toFixed(0)}%
                </span>
                <span className="text-xs tracking-tighter opacity-40 mb-1" style={{ color: accentColor }}>
                  {metric.confidence === DataConfidence.MEASURED ? 'High' : 
                   metric.confidence === DataConfidence.MODELED ? 'Med' : 'Low'} Conf.
                </span>
              </div>
            </div>
            {/* Tooltip Arrow */}
            <div 
              className="w-2 h-2 bg-surface/90 border-r border-b rotate-45 mx-auto -mt-1"
              style={{ borderColor: `${accentColor}20` }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDetail && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 z-dropdown w-64 p-4 bg-surface/95 backdrop-blur-xl scholarly-border rounded-2xl shadow-2xl pointer-events-auto"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <h4 className="font-sans text-2xl leading-tight font-semibold" style={{ color: isDark && metric.label === 'Reef Health' ? 'var(--color-accent-secondary)' : accentColor }}>{metric.label}</h4>
                <span className="text-xs opacity-40" style={{ color: accentColor }}>{metric.id}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 border-t pt-3" style={{ borderColor: `${accentColor}20` }}>
                <div>
                  <span className="block text-xs opacity-40 mb-1" style={{ color: accentColor }}>Magnitude</span>
                  <span className="block text-3xl font-serif" style={{ color: accentColor }}>{(metric.value * 100).toFixed(0)}%</span>
                </div>
                <div className="relative group/conf">
                  <span className="block text-xs opacity-40 mb-1" style={{ color: accentColor }}>Confidence</span>
                  <span className="block text-3xl font-serif underline decoration-dotted" style={{ color: accentColor }}>
                    {metric.confidence === DataConfidence.MEASURED || metric.confidence === DataConfidence.VERIFIED ? '98%' : 
                     metric.confidence === DataConfidence.MODELED ? '74%' : 
                     metric.confidence === DataConfidence.INFERRED ? '42%' : '15%'}
                  </span>
                  {/* Methodology Detail Tooltip */}
                  <div className="absolute left-0 bottom-full mb-2 w-48 p-2 bg-surface border border-line rounded-md text-xs text-fg opacity-0 group-hover/conf:opacity-100 pointer-events-none transition-opacity z-tooltip">
                    <div className="font-bold mb-1">Methodology Archive:</div>
                    {metric.confidence === DataConfidence.MODELED ? 
                      "Simulated via hydrodynamic models and historical regression. Accuracy verified against 2025 sensor baseline." :
                     metric.confidence === DataConfidence.INFERRED ? 
                      "Derived indirectly via satellite spectral analysis and biological proxies. Higher uncertainty due to cloud cover." :
                      "Directly observed via IoT sensors and visual monitoring with SRI validation."}
                    <div className="mt-2 text-data underline cursor-pointer pointer-events-auto">View Whitepaper →</div>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-xs opacity-40" style={{ color: accentColor }}>Systemic Stress</span>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: `${accentColor}10` }}>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.stress * 100}%` }}
                    className="h-full"
                    style={{ backgroundColor: accentColor }}
                  />
                </div>
              </div>

              <p className="text-xs font-sans opacity-60 leading-relaxed font-semibold" style={{ color: accentColor }}>
                Source Authority: <span style={{ color: accentColor }}>{metric.metadata?.sourceAuthority || 'N/A'}</span>
              </p>
            </div>
            
            {/* Pointer */}
            <div 
              className="absolute top-full left-1/2 -translate-x-1/2 w-4 h-4 bg-surface border-r border-b rotate-45 -mt-2" 
              style={{ borderColor: `${accentColor}20` }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
        <span 
          className="text-xs bg-surface/80 px-2 py-1 rounded scholarly-border"
          style={{ color: accentColor }}
        >
          {(metric.value * 100).toFixed(0)}% Magnitude
        </span>
      </div>
    </motion.div>
  );
};
