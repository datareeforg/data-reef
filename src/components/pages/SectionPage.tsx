import React from 'react';
import { motion } from 'framer-motion';
import { HeroSection } from '../core/HeroSection.tsx';
import { LegibilityLayer, ProtectedText } from '../core/LegibilitySystem.tsx';
import { Share2, Play, Info } from 'lucide-react';
import { EnvironmentalParallax } from '../core/EnvironmentalParallax.tsx';

interface Annotation {
  id: string;
  x: number;
  y: number;
  label: string;
  description?: string;
  layer: 'bg' | 'mg' | 'fg';
}

interface SectionPageProps {
  title: string;
  bgImage: string;
  children?: React.ReactNode;
  debug?: boolean;
  parallaxLayers?: { bg: string; mg: string; fg: string };
  annotations?: Annotation[];
}

export const SectionPage: React.FC<SectionPageProps> = ({ 
  title, 
  bgImage, 
  children, 
  debug = false,
  parallaxLayers,
  annotations
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-fg"
    >
      <HeroSection bgImage={bgImage} title={title} debug={debug} />
      
      <div className="max-w-7xl mx-auto py-16 md:py-20 px-4 md:px-8 relative overflow-hidden">
        <LegibilityLayer theme="dark" intensity="high" debug={debug}>
          <div className="relative z-20 space-y-12">
            {/* Parallax Illustration Section */}
            {parallaxLayers && (
              <section className="space-y-5 md:space-y-6">
                <div className="space-y-4">
                  <span className="text-xs text-white/65">Ecological Illustration</span>
                  <h2 className="text-3xl md:text-5xl font-serif text-white">{title} Environments</h2>
                </div>
                <EnvironmentalParallax 
                  title={title}
                  layers={parallaxLayers}
                  annotations={annotations}
                />
              </section>
            )}

            {/* Video Section */}
            <section id="video-exploration" className="space-y-5 md:space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-end gap-8">
                <div className="space-y-4">
                  <span className="text-xs text-white/65">Cinematic Audit</span>
                  <h2 className="text-3xl md:text-5xl font-serif text-white">Visualizing {title}</h2>
                </div>
                <button 
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: `Data Reef - ${title} Deep Dive`,
                        url: window.location.href
                      });
                    }
                  }}
                  className="flex items-center gap-3 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full transition-all group border border-white/10"
                >
                  <Share2 size={18} className="text-fg group-hover:rotate-12 transition-transform" />
                  <span className="text-xs text-fg font-bold">Share Deep Dive</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                <div className="lg:col-span-2 aspect-video bg-white/5 rounded-3xl border border-white/10 relative overflow-hidden group cursor-pointer">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:scale-110 transition-transform border border-white/20">
                      <Play size={40} className="text-white fill-white ml-2" />
                    </div>
                  </div>
                  <img 
                    src={bgImage} 
                    alt={title} 
                    className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000"
                  />
                </div>
                <div className="space-y-5 md:space-y-6 flex flex-col justify-center">
                  <div className="p-5 md:p-6 glass-card rounded-2xl border border-white/10 space-y-6">
                    <div className="flex items-center gap-3 text-white/65">
                      <Info size={16} />
                      <span className="text-xs">Video Description</span>
                    </div>
                    <ProtectedText variant="body" className="text-white leading-relaxed">
                      This cinematic exploration dives into the metabolic pulse of the {title.toLowerCase()}, 
                      revealing the hidden causal threads that connect urban production to biological resilience.
                    </ProtectedText>
                  </div>
                </div>
              </div>
            </section>

            {/* Content Section */}
            <div className="relative z-20">
              {children || (
                <div className="space-y-5 md:space-y-6">
                  <ProtectedText variant="subtitle" className="text-white leading-relaxed">
                    This is a dedicated exploration of the {title.toLowerCase()} layer.
                  </ProtectedText>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                    <div className="p-5 md:p-8 glass-card rounded-3xl border border-white/10">
                      <h3 className="text-2xl font-sans mb-6 text-white font-semibold">Historical Context</h3>
                      <ProtectedText variant="body" className="text-white leading-relaxed opacity-80">
                        Understanding the systemic evolution of this environmental layer through long-term metabolic audit.
                      </ProtectedText>
                    </div>
                    <div className="p-5 md:p-8 glass-card rounded-3xl border border-white/10">
                      <h3 className="text-2xl font-sans mb-6 text-white font-semibold">Current Dynamics</h3>
                      <ProtectedText variant="body" className="text-white leading-relaxed opacity-80">
                        Real-time flux monitoring indicates a shift in the biological baseline of the coastal architecture.
                      </ProtectedText>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </LegibilityLayer>
      </div>
    </motion.div>
  );
};
