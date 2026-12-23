/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { motion, useTransform, AnimatePresence } from 'framer-motion';
import { useSafeScroll } from '../../utils/useSafeScroll.ts';
import { MetricGlyph } from '../glyphs/MetricGlyph.tsx';
import { EcosystemResilienceGlyph } from '../glyphs/EcosystemResilienceGlyph.tsx';
import { getThemeColor } from '../../constants/colors.ts';
import { MetricState } from '../../types.ts';
import { VoiceAssistant } from '../systems/VoiceAssistant.tsx';
import { EventData } from '../../types/events.ts';
import { EventCard } from './EventCard.tsx';
import { ZoomAnnotate } from '../tools/ZoomAnnotate.tsx';
import { Maximize2, Video, ArrowRight, Share2 } from 'lucide-react';
import { WaterEffects } from './WaterEffects.tsx';
import { LegibilityLayer, ProtectedText } from './LegibilitySystem.tsx';
import { useNavigate } from 'react-router-dom';
import { Magnifier } from '../magnify/Magnifier.tsx';
import { pickSpecimen, Specimen } from '../../data/microscopeSpecimens.ts';

// Clicks on these never trigger magnification
const NO_MAGNIFY = 'button, a, input, select, textarea, canvas, label, .glass-card, [data-no-magnify]';

interface NarrativeSectionProps {
  id: string;
  title: string;
  description: string;
  metrics: MetricState[];
  events?: EventData[];
  children?: React.ReactNode;
  bgImage?: string;
  onMetricFocus?: (metric: MetricState) => void;
  isMetricActive?: boolean;
  debug?: boolean;
  visibleMetricTypes?: string[];
  isFocused?: boolean;
}

export const NarrativeSection: React.FC<NarrativeSectionProps> = ({ 
  id, title, description, metrics, events = [], children, bgImage, onMetricFocus, isMetricActive = false, debug = false,
  visibleMetricTypes = ['measured', 'modeled', 'inferred'],
  isFocused = false
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [hoveredMetric, setHoveredMetric] = useState<MetricState | null>(null);
  const [selectedMetrics, setSelectedMetrics] = useState<MetricState[]>([]);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [currentScroll, setCurrentScroll] = useState(0);
  const [magnified, setMagnified] = useState<{ specimen: Specimen; origin: { x: number; y: number } } | null>(null);

  // Click on open illustration space → microscope view of what's there
  const handleIllustrationClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest(NO_MAGNIFY) || window.getSelection()?.toString()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const specimen = pickSpecimen(id, (e.clientX - rect.left) / rect.width);
    if (specimen) setMagnified({ specimen, origin: { x: e.clientX, y: e.clientY } });
  };

  const navigate = useNavigate();

  const { scrollYProgress } = useSafeScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  useEffect(() => {
    return scrollYProgress.on('change', (v) => setCurrentScroll(v));
  }, [scrollYProgress]);

  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.95, 1, 1, 0.95]);
  
  // Parallax intensity scales down when metric is active
  const parallaxRange = isMetricActive ? ["-2%", "2%"] : ["-10%", "10%"];
  const bgY = useTransform(scrollYProgress, [0, 1], parallaxRange);
  const fgY = useTransform(scrollYProgress, [0, 1], ["0%", "0%"]); // Foreground stays relative

  const handleMetricSelect = (metric: MetricState) => {
    setSelectedMetrics(prev => {
      if (prev.find(m => m.id === metric.id)) {
        return prev.filter(m => m.id !== metric.id);
      }
      if (prev.length >= 2) {
        return [prev[1], metric];
      }
      return [...prev, metric];
    });
  };

  return (
    <section 
      ref={ref}
      id={id}
      onClick={handleIllustrationClick}
      className={`cursor-zoom-in relative lg:min-h-[85vh] flex items-center justify-center py-14 md:py-20 overflow-hidden transition-all duration-1000 ${
        isFocused ? 'bg-transparent' : 'bg-fg/40'
      }`}
    >
      {/* Reading Progress Indicator */}
      <motion.div 
        className="absolute top-0 left-0 h-1 bg-accent dark:bg-data z-50"
        style={{ scaleX: scrollYProgress, transformOrigin: "0%" }}
      />

      {/* Background Illustration Layer (Parallax) */}
      <motion.div 
        className="absolute inset-0 z-0 grayscale sepia-[0.1] contrast-[1.1] transition-all duration-1000"
        animate={{
          scale: isMetricActive ? 0.9 : 1,
          opacity: isMetricActive ? 0.2 : isFocused ? 0.5 : 0.2,
          filter: isMetricActive ? 'blur(15px)' : isFocused ? 'blur(0px)' : 'blur(4px)'
        }}
        style={{ 
          backgroundImage: `url(${bgImage || 'https://picsum.photos/seed/nature/1920/1080'})`,
          backgroundSize: '120% 120%', // Larger for parallax movement
          backgroundPosition: 'center',
          y: bgY
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-surface/80 via-transparent to-surface/80 z-0" />

      {/* Water Effects for Ocean and Reef Layers */}
      {(id === 'ocean' || id === 'reef') && <WaterEffects />}

      {/* Zoom Trigger */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsZoomOpen(true)}
        aria-label={`Annotate ${title} illustration`}
        className="absolute top-4 right-4 md:top-8 md:right-8 z-20 p-3 rounded-full bg-surface/40 backdrop-blur-md border border-line dark:border-data/10 text-muted dark:text-data/40 hover:text-accent/60 dark:hover:text-data/60 transition-colors shadow-xl"
      >
        <Maximize2 size={18} />
      </motion.button>

      {/* Event Cards Layer */}
      <div data-no-magnify className="contents cursor-auto">
        {events.map(event => (
          <EventCard 
            key={event.id}
            event={event}
            isVisible={currentScroll >= event.scrollOffset[0] && currentScroll <= event.scrollOffset[1]}
          />
        ))}
      </div>

      <motion.div 
        style={{ opacity, scale }}
        className="relative z-10 max-w-7xl w-full px-4 md:px-8 flex flex-col lg:flex-row gap-8 lg:gap-12 items-center"
      >
        <div className="flex-1 w-full space-y-6 relative">
          <LegibilityLayer theme="dark" intensity="low" debug={debug} textColor="text-accent dark:text-data">
            <motion.div 
              whileHover={{ scale: 1.02, backgroundColor: "rgba(var(--paper), 0.1)" }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="space-y-5 p-5 md:p-8 glass-card rounded-3xl transition-colors duration-300"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-px bg-surface" />
                  <p className="text-xs text-white">Plate {id.toUpperCase()}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <VoiceAssistant text={`${title}. ${description}`} />
                  
                  <button 
                    onClick={() => navigate(`/${id}`)}
                    className="flex items-center gap-2 px-4 py-2 bg-fg/10 hover:bg-accent/20 rounded-full transition-all group"
                  >
                    <Video size={14} className="text-fg group-hover:scale-110 transition-transform" />
                    <span className="text-xs text-white font-bold">Deep Dive</span>
                  </button>

                  <button 
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: `Data Reef - ${title}`,
                          text: description,
                          url: window.location.href + id
                        });
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-fg/10 hover:bg-accent/20 rounded-full transition-all group"
                  >
                    <Share2 size={14} className="text-fg group-hover:scale-110 transition-transform" />
                    <span className="text-xs text-white font-bold">Share</span>
                  </button>
                </div>
                <ProtectedText variant="title">
                  {title}
                </ProtectedText>
              </div>

              <div className="space-y-5">
                <div className="space-y-3">
                  <ProtectedText variant="body" className="text-muted dark:text-data/70 border-l-2 border-line dark:border-data/10 pl-4 md:pl-6">
                    {description}
                  </ProtectedText>
                  
                  <button 
                    onClick={() => navigate(`/${id}`)}
                    className="ml-4 md:ml-6 flex items-center gap-2 text-xs text-white hover:text-fg transition-colors group"
                  >
                    <span>Read More</span>
                    <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
                
                {/* Metric Flow Container */}
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 md:gap-4 pt-2 relative">
                  {metrics.filter(m => m && visibleMetricTypes.includes(m.confidence)).map(m => {
                    const importance = m.importance || 0.5;
                    const scale = 0.8 + (importance * 0.4);
                    const opacity = 0.6 + (importance * 0.4);
                    
                    return (
                      <div 
                        key={m.id} 
                        className="flex flex-col items-center gap-2 group relative"
                        onMouseEnter={() => setHoveredMetric(m)}
                        onMouseLeave={() => setHoveredMetric(null)}
                        style={{ opacity }}
                      >
                        {m.id === 'ecosystemResilience' ? (
                          <EcosystemResilienceGlyph 
                            metric={m} 
                            size={40 * scale}
                            onFocus={onMetricFocus}
                          />
                        ) : (
                          <MetricGlyph 
                            metric={m} 
                            size={40 * scale}
                            onFocus={onMetricFocus}
                            onSelect={handleMetricSelect}
                            isSelected={selectedMetrics.some(sm => sm.id === m.id)}
                            layer={id}
                          />
                        )}

                        {/* Metric Tooltip */}
                        <AnimatePresence>
                          {hoveredMetric?.id === m.id && (
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 10, scale: 0.95 }}
                              className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 w-64 p-4 bg-surface/98 backdrop-blur-xl scholarly-border rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] z-[999] pointer-events-none"
                              style={{
                                transform: 'translateX(-50%)',
                                maxWidth: 'calc(100vw - 40px)'
                              }}
                            >
                              <div className="space-y-3">
                                <div className="flex justify-between items-start">
                                  <h4 className="font-sans text-lg leading-none font-semibold" style={{ color: getThemeColor(m, true) }}>{m.label}</h4>
                                  <span className="font-mono text-xs" style={{ color: `${getThemeColor(m, true)}66` }}>{(m.value * 100).toFixed(1)}%</span>
                                </div>
                                <div className="h-px w-full" style={{ backgroundColor: `${getThemeColor(m, true)}1a` }} />
                                
                                <div className="space-y-2">
                                  <p className="text-xs font-sans leading-relaxed font-semibold" style={{ color: `${getThemeColor(m, true)}b3` }}>
                                    {m.impact || "Systemic indicator of environmental flux and biological resilience within this layer."}
                                  </p>
                                  
                                  <div className="p-2 bg-fg/5 rounded-lg space-y-1">
                                    <span className="block text-xs text-muted">Data Origin</span>
                                    <span className="block text-xs font-sans text-fg/80 leading-tight font-semibold">
                                      {m.metadata?.dataSource || "Synthesized from regional telemetry networks."}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex justify-between items-center pt-1">
                                  <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getThemeColor(m, true) }} />
                                    <span className="text-xs" style={{ color: `${getThemeColor(m, true)}66` }}>Live Feed</span>
                                  </div>
                                  <span className="text-xs px-2 py-0.5 bg-raised text-accent rounded-full font-bold">
                                    {m.confidence}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>

                {/* Comparison Overlay */}
                <AnimatePresence>
                  {selectedMetrics.length === 2 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[400] w-full max-w-2xl px-6"
                    >
                      <div className="glass-card p-6 rounded-3xl border border-line shadow-2xl flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                          <h3 className="text-xs text-muted">Metric Comparison</h3>
                          <button 
                            onClick={() => setSelectedMetrics([])}
                            className="text-xs text-muted hover:text-fg transition-colors"
                          >
                            Clear
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-8">
                          {selectedMetrics.map(m => (
                            <div key={m.id} className="space-y-2">
                              <div className="flex justify-between items-end">
                                <span className="text-sm font-sans text-fg font-semibold">{m.label}</span>
                                <span className="text-xs font-mono text-muted">{(m.value * 100).toFixed(1)}%</span>
                              </div>
                              <div className="h-2 bg-fg/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${m.value * 100}%` }}
                                  className="h-full"
                                  style={{ backgroundColor: getThemeColor(m, true) }}
                                />
                              </div>
                              <div className="flex justify-between text-xs tracking-tighter text-muted">
                                <span>Stress: {(m.stress * 100).toFixed(0)}%</span>
                                <span>{m.confidence}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </LegibilityLayer>
        </div>

        <div className={`flex-1 w-full h-full relative ${children ? 'block' : 'hidden lg:block lg:min-h-[420px]'}`}>
          {children && <div data-no-magnify className="contents cursor-auto">{children}</div>}
          {/* Decorative Elements from Image */}
          <div className="hidden lg:block absolute -top-12 -right-12 w-32 h-32 border border-line dark:border-data/10 rounded-full animate-spin-slow" />
          <div className="hidden lg:block absolute bottom-12 -left-12 w-24 h-24 border border-line dark:border-data/5 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] border border-accent/[0.02] dark:border-data/[0.02] rounded-full pointer-events-none" />
        </div>
      </motion.div>
      <AnimatePresence>
        {magnified && (
          <Magnifier
            specimen={magnified.specimen}
            origin={magnified.origin}
            bgImage={bgImage}
            onClose={() => setMagnified(null)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isZoomOpen && (
          <ZoomAnnotate 
            imageUrl={bgImage || 'https://picsum.photos/seed/nature/1920/1080'}
            title={title}
            onClose={() => setIsZoomOpen(false)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};
