import React, { useEffect, useState, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { AudioEngine } from '../systems/AudioEngine.tsx';

import { ChevronUp, Shield, ChevronDown, Loader2 } from 'lucide-react';
import { NarrativeSection } from '../core/NarrativeSection.tsx';
import { HeroSection } from '../core/HeroSection.tsx';
import { LegibilityLayer, ProtectedText } from '../core/LegibilitySystem.tsx';
import { NARRATIVE_EVENTS } from '../../data/events.ts';
import { FieldNotes } from '../fieldnotes/FieldNotes.tsx';
import { FeedbackLoop } from '../flows/FeedbackLoop.tsx';

// Lazy load heavy visualization components
const ReefThreeScene = lazy(() => import('../layers/ReefThreeScene.tsx').then(m => ({ default: m.ReefThreeScene })));
const ReefResilienceGame = lazy(() => import('../simulation/ReefResilienceGame.tsx').then(m => ({ default: m.ReefResilienceGame })));
const CausalThreads = lazy(() => import('../flows/CausalThreads.tsx').then(m => ({ default: m.CausalThreads })));

const SystemStorylines = lazy(() => import('../flows/SystemStorylines.tsx').then(m => ({ default: m.SystemStorylines })));

import { UrbanRunoffSketch, ThermalPlumeSketch, BiodiversityMapSketch, WastewaterPlumeSketch } from '../flows/NarrativeReveal.tsx';

const ComponentLoader = () => (
  <div className="flex items-center justify-center p-4">
    <Loader2 className="w-4 h-4 animate-spin text-muted" />
  </div>
);

interface HomePageProps {
  progress: number;
  metrics: any;
  policies: any;
  togglePolicy: (id: string) => void;
  globalMetrics: any;
  handleMetricFocus: (metric: any) => void;
  activeSection: string;
  setActiveSection: (section: string) => void;
  setIsInterventionModalOpen: (open: boolean) => void;
  setIsComparing: (open: boolean) => void;
  showScrollTop: boolean;
  isMetricActive: boolean;
  debug?: boolean;
  timeState?: number;
  visibleMetricTypes?: string[];
}

export function HomePage({ 
  progress, 
  metrics, 
  policies, 
  togglePolicy, 
  globalMetrics, 
  handleMetricFocus, 
  activeSection, 
  setActiveSection,
  setIsInterventionModalOpen,
  setIsComparing,
  showScrollTop,
  isMetricActive,
  debug = false,
  timeState = 0.5,
  visibleMetricTypes = ['measured', 'modeled', 'inferred']
}: HomePageProps) {
  const [localHealthBoost, setLocalHealthBoost] = useState(0);
  // The 3D reef is desktop-only: software-heavy on phones, and its column is hidden there
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setIsDesktop(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    if (localHealthBoost > 0) {
      const timer = setTimeout(() => setLocalHealthBoost(0), 3000);
      return () => clearTimeout(timer);
    }
  }, [localHealthBoost]);

  useEffect(() => {
    const handleScroll = () => {
      // Determine active section based on scroll
      const sections = ['hero', 'city', 'shoreline', 'ocean', 'biodiversity', 'reef', 'echo'];
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 400 && rect.bottom >= 400) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [setActiveSection]);

  return (
    <>
      <Suspense fallback={null}>
        <AudioEngine scrollProgress={progress} timeState={timeState} />
      </Suspense>
      <Suspense fallback={null}>
        <CausalThreads metrics={metrics} scrollProgress={progress} />
      </Suspense>
      <Suspense fallback={null}>
        <SystemStorylines metrics={metrics} progress={progress} />
      </Suspense>

      <FieldNotes />

      <UrbanRunoffSketch progress={progress} />
      <WastewaterPlumeSketch progress={progress} />
      <ThermalPlumeSketch progress={progress} />
      <BiodiversityMapSketch progress={progress} />
      
      <section id="hero" className="relative">
        <HeroSection 
          bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31123163452?profile=original" 
          debug={debug}
        />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2, type: "spring", stiffness: 300, damping: 20 }}
          className="absolute bottom-32 md:bottom-24 left-1/2 -translate-x-1/2 z-20 w-max flex items-center gap-5 md:gap-8 bg-surface/40 backdrop-blur-xl px-6 py-4 md:px-8 md:py-5 rounded-2xl border border-line shadow-2xl"
        >
          <div className="text-center">
            <span className="block text-xs text-muted mb-1 whitespace-nowrap">Reef health</span>
            <span className="block text-2xl font-mono font-medium text-fg">{(globalMetrics.reefHealthIndex * 100).toFixed(1)}<span className="text-muted">%</span></span>
          </div>
          <div className="w-px h-10 bg-line" />
          <div className="text-center">
            <span className="block text-xs text-muted mb-1 whitespace-nowrap">Confidence</span>
            <span className="block text-2xl font-mono font-medium text-fg">{(globalMetrics.dataConfidenceIndex * 100).toFixed(1)}<span className="text-muted">%</span></span>
          </div>
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3 }}
          onClick={() => document.getElementById('reef')?.scrollIntoView({ behavior: 'smooth' })}
          aria-label="Scroll to the reef"
          className="absolute bottom-4 md:bottom-8 left-1/2 -translate-x-1/2 z-20 p-3 text-white/60 hover:text-white transition-colors"
        >
          <ChevronDown size={28} />
        </motion.button>
      </section>


      <div className="fixed left-4 xl:left-8 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col items-center gap-4 pointer-events-none">
        <div className="h-48 w-px bg-accent/20 relative">
          <motion.div 
            className="absolute top-0 left-0 w-full bg-accent"
            style={{ height: `${progress * 100}%` }}
          />
        </div>
        <span className="text-xs vertical-rl rotate-180 text-muted">
          Depth: {(progress * 1000).toFixed(0)}m
        </span>
      </div>

      <section className="py-16 md:py-20 px-4 md:px-8 bg-surface relative overflow-hidden border-y border-line">
        <div className="max-w-4xl mx-auto text-center space-y-5 md:space-y-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div className="flex items-center justify-center gap-4 mb-8">
              <div className="w-12 h-px bg-accent/20" />
              <span className="text-xs text-muted">Our Mission</span>
              <div className="w-12 h-px bg-accent/20" />
            </div>
            <h2 className="text-3xl md:text-5xl font-serif text-fg leading-tight tracking-tight">
              Ensuring Data Legibility & Ecosystem Accountability
            </h2>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="space-y-5 md:space-y-6"
          >
            <p className="text-xl md:text-2xl font-sans text-muted leading-relaxed max-w-3xl mx-auto font-semibold">
              Data Reef transforms complex environmental metrics into clear, actionable narratives. 
              We believe that by making the invisible pulse of our oceans legible, we can hold 
              global systems accountable and secure a resilient future for our coral ecosystems.
            </p>
            
            <div className="flex justify-center gap-8 pt-8">
              <div className="text-center">
                <span className="block text-2xl font-sans text-fg font-semibold">Legibility</span>
                <span className="block text-xs text-muted mt-1">Clarity of Insight</span>
              </div>
              <div className="w-px h-12 bg-fg/10" />
              <div className="text-center">
                <span className="block text-2xl font-sans text-fg font-semibold">Accountability</span>
                <span className="block text-xs text-muted mt-1">Systemic Responsibility</span>
              </div>
            </div>
          </motion.div>
        </div>
        
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.02] pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-[radial-gradient(circle,rgba(var(--accent),0.1)_0%,transparent_70%)]" />
        </div>
      </section>

      <div className="relative z-10">
        <NarrativeSection
          id="city"
          title="Urban Production"
          description="Community metabolism / nutrient legacy begins here. The coastal city is a biological engine, consuming freshwater and exhaling nutrient-rich effluent."
          bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31082445267?profile=original"
          events={NARRATIVE_EVENTS.city}
          metrics={[
            metrics.wastewaterQuality,
            metrics.stormwaterLoad,
            metrics.industrialEffluent,
            metrics.emissions,
            metrics.energyIntensity,
            metrics.sanitationAccess,
            metrics.zoningEnforcement,
            metrics.freshwaterWithdrawal,
            metrics.urbanWater
          ]}
          onMetricFocus={handleMetricFocus}
          isMetricActive={isMetricActive}
          debug={debug}
          visibleMetricTypes={visibleMetricTypes}
          isFocused={activeSection === 'city'}
        />

        <NarrativeSection
          id="shoreline"
          title="Shoreline Paradox"
          description="Interface ecology / where land meets reef. The beach is the first accounting layer, filtering urban runoff before it enters the open pulse of the ocean."
          bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31082445101?profile=original"
          events={NARRATIVE_EVENTS.shoreline}
          metrics={[
            metrics.coastalErosion,
            metrics.mangroveCover,
            metrics.natureInfrastructure,
            metrics.sedimentation
          ]}
          onMetricFocus={handleMetricFocus}
          isMetricActive={isMetricActive}
          debug={debug}
          visibleMetricTypes={visibleMetricTypes}
          isFocused={activeSection === 'shoreline'}
        />

        <NarrativeSection
          id="ocean"
          title="The Pulse"
          description="Hydrodynamics / circulation & transformation. The surface ocean is a dynamic metabolism, carrying heat and acidity across the global reef network."
          bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31082445663?profile=original"
          events={NARRATIVE_EVENTS.ocean}
          metrics={[
            metrics.sstAnomaly,
            metrics.oceanAcidity,
            metrics.oceanTurbidity,
            metrics.algalBloom,
            metrics.seaLevel
          ]}
          onMetricFocus={handleMetricFocus}
          isMetricActive={isMetricActive}
          debug={debug}
          visibleMetricTypes={visibleMetricTypes}
          isFocused={activeSection === 'ocean'}
        />

        <NarrativeSection
          id="biodiversity"
          title="Living Library"
          description="Biodiversity accumulation & structural memory. Species richness and functional diversity represent the accumulated resilience of the system."
          bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31082450057?profile=original"
          events={NARRATIVE_EVENTS.biodiversity}
          metrics={[
            metrics.coralCover,
            metrics.fishBiomass,
            metrics.speciesRichness,
            metrics.ecosystemResilience
          ]}
          onMetricFocus={handleMetricFocus}
          isMetricActive={isMetricActive}
          debug={debug}
          visibleMetricTypes={visibleMetricTypes}
          isFocused={activeSection === 'biodiversity'}
        />

        <NarrativeSection
          id="reef"
          title="The Living Reef"
          description="The metabolic climax of the coastal system. Here, the nutrient legacy of the city meets the biological resilience of the coral architecture."
          bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31123163484?profile=original"
          events={NARRATIVE_EVENTS.reef}
          metrics={[
            metrics.reefHealth,
            metrics.calcificationRate,
            metrics.structuralComplexity,
            metrics.ecosystemResilience
          ]}
          onMetricFocus={handleMetricFocus}
          isMetricActive={isMetricActive}
          debug={debug}
          visibleMetricTypes={visibleMetricTypes}
          isFocused={activeSection === 'reef'}
        >
          <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-center justify-between">
            {isDesktop && <Suspense fallback={<ComponentLoader />}>
              <ReefThreeScene 
                health={globalMetrics.reefHealthIndex} 
                scrollProgress={progress} 
                localHealthBoost={localHealthBoost}
              />
            </Suspense>}
            <Suspense fallback={<ComponentLoader />}>
              <ReefResilienceGame onAction={() => setLocalHealthBoost(0.2)} />
            </Suspense>
          </div>
        </NarrativeSection>

        <NarrativeSection
          id="echo"
          title="Human Echo"
          description="Governance, perception, and accountability. Societal feedback loops close the cycle, connecting reef health back to human food security."
          bgImage="https://picsum.photos/seed/reef-echo/1920/1080"
          metrics={[
            metrics.esgTransparency,
            metrics.tourismPressure
          ]}
          onMetricFocus={handleMetricFocus}
          isMetricActive={isMetricActive}
          debug={debug}
          visibleMetricTypes={visibleMetricTypes}
          isFocused={activeSection === 'echo'}
        />

        <section id="accountability" className="bg-transparent py-16 md:py-20 px-4 md:px-8 relative overflow-hidden">
          <LegibilityLayer theme="dark" intensity="high" debug={debug}>
            <div className="max-w-7xl mx-auto space-y-5 md:space-y-6 relative z-20">
              <div className="space-y-3">
                <span className="eyebrow !text-white/70">Systemic accountability</span>
                <ProtectedText variant="title" className="text-white">
                  The Feedback Loop
                </ProtectedText>
                <ProtectedText variant="body" className="text-white/80 max-w-2xl">
                  Quantifying the Urban-to-reef nutrient pathway and carbon-to-bleaching modeling.
                </ProtectedText>
              </div>

              <FeedbackLoop metrics={metrics} />
            </div>
          </LegibilityLayer>
        </section>
      </div>
    </>
  );
}
