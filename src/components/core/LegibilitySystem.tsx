/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';

const LegibilityContext = createContext<{ textColor?: string }>({});

interface LegibilityLayerProps {
  children: React.ReactNode;
  theme?: 'light' | 'dark';
  intensity?: 'none' | 'low' | 'medium' | 'high';
  debug?: boolean;
  textColor?: string;
  isFocusMode?: boolean; // Enhance: Focus Mode toggle
}

export const LegibilityLayer: React.FC<LegibilityLayerProps> = ({ 
  children, 
  theme = 'light', 
  intensity = 'medium',
  debug = false,
  textColor,
  isFocusMode = false
}) => {
  const overlayClass = theme === 'dark' ? 'hero-overlay-dark' : 'hero-overlay-light';
  const opacity = intensity === 'none' ? 'opacity-0' : intensity === 'low' ? 'opacity-40' : intensity === 'medium' ? 'opacity-70' : 'opacity-90';
  
  // Harden: CSS Fallback for backdrop-filter
  const fallbackBg = theme === 'dark' ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.4)';
  const blurIntensity = isFocusMode ? 'backdrop-blur-xl' : 'backdrop-blur-md';

  return (
    <LegibilityContext.Provider value={{ textColor }}>
      {/* A dark overlay scopes the dark tokens, so text inside stays light in both themes */}
      <div className={`relative w-full h-full ${theme === 'dark' ? 'text-fg' : ''}`} data-theme={theme === 'dark' ? 'dark' : undefined}>
        {/* Background Protection Overlay */}
        {intensity !== 'none' && (
          <div 
            className={`absolute inset-0 z-10 pointer-events-none transition-all duration-700 ${overlayClass} ${opacity} ${blurIntensity}`}
            style={{ backgroundColor: fallbackBg }}
          />
        )}
        
        {/* Content Layer */}
        <div className="relative z-20 w-full h-full">
          {children}
        </div>

        {/* Debug Overlay */}
        {debug && (
          <div className="absolute inset-0 z-[100] pointer-events-none border-4 border-negative/20 mix-blend-overlay">
            <div className="absolute top-4 right-4 bg-negative text-white text-xs font-mono px-2 py-1 rounded">
              LEGIBILITY_DEBUG: {intensity.toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </LegibilityContext.Provider>
  );
};

interface ProtectedTextProps {
  children: React.ReactNode;
  variant?: 'title' | 'subtitle' | 'body';
  className?: string;
  shadow?: 'sm' | 'md' | 'lg';
  weight?: 'normal' | 'medium' | 'bold' | 'black';
  style?: React.CSSProperties;
  autoContrast?: boolean; // Missing: Auto-Contrast feature
}

// Secure: Sanitize text content to prevent XSS
const sanitizeText = (content: any): any => {
  if (typeof content === 'string') {
    return content.replace(/<[^>]*>?/gm, '');
  }
  return content;
};

export const ProtectedText: React.FC<ProtectedTextProps> = ({ 
  children, 
  variant = 'body', 
  className = '',
  shadow = 'md',
  weight = 'medium',
  style,
  autoContrast = false
}) => {
  const { textColor } = useContext(LegibilityContext);
  const baseStyles = "relative z-20 transition-all duration-300";
  
  const variantStyles = {
    title: "text-[clamp(2rem,5.5vw,3.5rem)] leading-[0.95] tracking-tight font-serif",
    subtitle: "text-[clamp(1.25rem,3vw,1.75rem)] leading-tight font-serif italic opacity-80",
    body: "text-[clamp(0.95rem,1.2vw,1.075rem)] leading-relaxed font-sans"
  };

  const weightStyles = {
    normal: "font-normal",
    medium: "font-medium",
    bold: "font-bold",
    black: "font-black"
  };

  const shadowStyles = {
    sm: "text-shadow-sm",
    md: "text-shadow-md",
    lg: "text-shadow-lg"
  };

  const finalTextColor = textColor || "";
  
  // Enhance: Auto-Contrast implementation using mix-blend-mode for dynamic legibility
  const contrastClass = autoContrast ? "mix-blend-difference" : "";
  const contrastStyle: React.CSSProperties = autoContrast ? { 
    color: 'white',
    filter: 'contrast(1.5) brightness(1.2)'
  } : {};

  return (
    <div 
      className={`${baseStyles} ${variantStyles[variant]} ${weightStyles[weight]} ${shadowStyles[shadow]} ${finalTextColor} ${contrastClass} ${className}`} 
      style={{ ...contrastStyle, ...style }}
    >
      {React.Children.map(children, sanitizeText)}
    </div>
  );
};

export const LegibilityDebugToggle: React.FC<{ onToggle: (val: boolean) => void }> = ({ onToggle }) => {
  const [active, setActive] = useState(false);

  const toggle = () => {
    const newVal = !active;
    setActive(newVal);
    onToggle(newVal);
  };

  return (
    <button 
      onClick={toggle}
      className={`fixed bottom-24 right-8 z-[200] p-3 rounded-full shadow-2xl transition-all ${active ? 'bg-negative text-white' : 'bg-surface/80 text-accent'}`}
      title="Toggle Legibility Debug Mode"
    >
      {active ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  );
};
