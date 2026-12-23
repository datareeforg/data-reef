import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Info, Database, Activity, Globe, Users, ArrowRight } from 'lucide-react';
import { LegibilityLayer, ProtectedText } from '../core/LegibilitySystem.tsx';
import { Link } from 'react-router-dom';

interface AboutSectionProps {
  bgImage?: string;
  badge: string;
  badgeColor?: string;
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const AboutSection: React.FC<AboutSectionProps> = ({
  bgImage,
  badge,
  badgeColor = "text-data bg-data/10",
  title,
  children,
  className = ""
}) => {
  return (
    <section className={`relative rounded-3xl overflow-hidden border border-line shadow-2xl p-5 md:p-8 md:p-10 ${className}`}>
      {/* Background Image & Soft Gradient Overlay */}
      {bgImage && (
        <div className="absolute inset-0 z-0">
          <img 
            src={bgImage} 
            alt="Reef Section Background" 
            className="w-full h-full object-cover opacity-25 filter contrast-125"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-surface/95 via-surface/85 to-surface/95 backdrop-blur-md" />
        </div>
      )}

      {!bgImage && (
        <div className="absolute inset-0 z-0 bg-fg/90 backdrop-blur-xl" />
      )}

      {/* Content */}
      <div className="relative z-10 space-y-10">
        <div className="space-y-4">
          <span className={`text-xs font-bold px-4 py-1.5 rounded-full w-fit block ${badgeColor}`}>
            {badge}
          </span>
          <h2 className="text-3xl md:text-5xl font-serif tracking-tight text-surface leading-tight">
            {title}
          </h2>
        </div>
        {children}
      </div>
    </section>
  );
};

export const AboutPage: React.FC = () => {
  return (
    <div className="relative min-h-screen bg-fg text-surface overflow-hidden">
      {/* Background Atmospheric Video Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <video 
          autoPlay 
          muted 
          loop 
          playsInline
          className="w-full h-full object-cover opacity-15 grayscale contrast-125"
        >
          <source src="https://cdn.pixabay.com/video/2021/04/12/70796-537482531_large.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-fg via-fg/70 to-fg" />
      </div>

      <div className="relative z-10 pt-32 pb-24 px-8 md:px-8 max-w-7xl mx-auto space-y-32">
        {/* Hero Section */}
        <LegibilityLayer theme="dark" intensity="low">
          <section className="space-y-5 md:space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 p-5 md:p-8 rounded-3xl bg-fg/80 backdrop-blur-xl border border-line shadow-2xl relative overflow-hidden"
            >
              <div className="absolute inset-0 z-0 opacity-20">
                <img 
                  src="https://storage.ning.com/topology/rest/1.0/file/get/31123163484?profile=original" 
                  alt="Coral Background" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-fg via-fg/80 to-transparent" />
              </div>

              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs text-data font-bold px-3 py-1 bg-data/10 rounded-full">Data Reef Monitorium</span>
                  <span className="text-xs text-positive px-3 py-1 bg-positive/10 rounded-full font-bold">v2.5.1-Stable</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-serif leading-none tracking-tighter text-surface">
                  Nothing Beyond <br />Measure.
                </h1>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-5 md:p-6 md:p-14 bg-fg/70 backdrop-blur-xl rounded-3xl border border-line shadow-xl"
            >
              <ProtectedText variant="subtitle" className="text-xl md:text-2xl font-sans text-surface max-w-3xl leading-relaxed font-semibold">
                Data Reef Monitorium is a systemic accountability engine designed to quantify the metabolic relationship between urban production and marine resilience.
              </ProtectedText>
            </motion.div>
          </section>
        </LegibilityLayer>

        {/* Mission Statement Section with Modular Background Image */}
        <LegibilityLayer theme="dark" intensity="medium">
          <AboutSection 
            badge="The Mission"
            badgeColor="text-data bg-data/10"
            title={<>From Reportable to <br />Reliably Reviewable.</>}
            bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31096067863?profile=original"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
              <div className="space-y-5 md:space-y-6">
                <ProtectedText variant="body" className="text-xl md:text-2xl font-sans text-surface leading-relaxed font-semibold">
                  Data Reef Monitorium's central mission is to transition environmental stewardship from being merely reportable to being reliably reviewable.
                </ProtectedText>
                
                <ProtectedText variant="body" className="text-surface/90 leading-relaxed text-base">
                  Its core objective is to make sustainability work more legible, traceable, and durable by structuring it as persistent evidence that can be carried forward, rather than reconstructed from memory during each new reporting cycle.
                </ProtectedText>

                <ProtectedText variant="body" className="text-surface/90 leading-relaxed text-base">
                  Because modern sustainability systems suffer from a growing gap between what is visibly asserted and what can be reliably believed, Data Reef Monitorium solves this crisis by ensuring explicit claims, contextualized evidence, human interpretation, and recorded validation remain intact across time.
                </ProtectedText>
              </div>

              <div className="space-y-5 md:space-y-6 flex flex-col justify-between">
                <div className="p-5 md:p-6 bg-fg/[0.04] rounded-3xl border border-line backdrop-blur-md">
                  <h4 className="text-xs text-data font-bold mb-4">Boundary Definition</h4>
                  <ProtectedText variant="body" className="text-surface/90 leading-relaxed text-sm font-sans font-semibold">
                    Data Reef Monitorium does not introduce another superficial dashboard. It establishes strict evidentiary provenance where environmental efforts generate cumulative, durable knowledge.
                  </ProtectedText>
                </div>

                <div className="pt-4 flex flex-wrap gap-4">
                  <Link 
                    to="/tools/observatory" 
                    className="px-8 py-4 bg-data text-fg text-xs rounded-full hover:bg-data transition-all font-bold flex items-center gap-3 shadow-lg"
                  >
                    Launch Monitorium Hub <ArrowRight size={14} />
                  </Link>
                  <Link 
                    to="/onboarding" 
                    className="px-8 py-4 bg-fg/10 text-surface text-xs rounded-full hover:bg-fg/20 transition-all font-bold flex items-center gap-3 border border-line"
                  >
                    Join Academy
                  </Link>
                </div>
              </div>
            </div>
          </AboutSection>
        </LegibilityLayer>

        {/* System Synthesis Section with Modular Background Image */}
        <LegibilityLayer theme="dark" intensity="medium">
          <AboutSection 
            badge="System Synthesis"
            badgeColor="text-positive bg-positive/10"
            title="The Digital Twin Protocol"
            bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31123163484?profile=original"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
              <div className="space-y-5 md:space-y-6">
                <div className="space-y-4">
                  <h4 className="text-xs text-positive font-bold">Purpose & Problem</h4>
                  <ProtectedText variant="body" className="text-surface/95 leading-relaxed text-base">
                    Marine ecosystems face unprecedented stress from climate change and urban runoff. Data Reef Monitorium synthesizes multi-source telemetry into a cohesive visual narrative, connecting urban actions directly to ecological outcomes.
                  </ProtectedText>
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs text-positive font-bold">Platform Philosophy</h4>
                  <ProtectedText variant="body" className="text-surface leading-relaxed font-sans text-lg font-semibold">
                    "To protect what we value, we must first be able to measure it." We prioritize legibility, high-fidelity simulation, and radical transparency in data confidence.
                  </ProtectedText>
                </div>
              </div>
              
              <div className="space-y-5 md:space-y-6">
                <div className="space-y-4">
                  <h4 className="text-xs text-positive font-bold">Core Workflows</h4>
                  <ul className="space-y-4">
                    {[
                      { title: 'Metric Interaction', desc: 'Real-time analysis of magnitude, confidence, and stress indicators.' },
                      { title: 'Layer Navigation', desc: 'Seamless transitions between City, Ocean, and Reef atmospheres.' },
                      { title: 'AI Intelligence', desc: 'Gemini-powered semantic search for deep environmental insights.' }
                    ].map((item, i) => (
                      <li key={i} className="p-4 bg-fg/[0.03] rounded-2xl border border-line flex gap-4 items-start">
                        <div className="w-2 h-2 rounded-full bg-positive mt-2 shrink-0" />
                        <div>
                          <span className="block text-xs font-bold text-surface mb-1">{item.title}</span>
                          <span className="block text-xs text-surface/80 leading-relaxed">{item.desc}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </AboutSection>
        </LegibilityLayer>

        {/* Mission Grid */}
        <LegibilityLayer theme="dark" intensity="medium">
          <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-6 p-5 md:p-6 bg-fg/80 backdrop-blur-xl rounded-3xl border border-line shadow-2xl hover:bg-fg/[0.05] transition-colors group">
              <div className="p-4 bg-data/20 rounded-2xl w-fit text-data group-hover:scale-110 transition-transform">
                <Database size={24} />
              </div>
              <h3 className="text-2xl font-sans text-surface font-semibold">Data Integrity</h3>
              <ProtectedText variant="body" className="text-sm text-surface/90 leading-relaxed">
                We leverage multi-modal telemetry from municipal sensors, satellite imagery, and benthic acoustic arrays to build a high-fidelity digital twin of the coastal ecosystem.
              </ProtectedText>
            </div>
            <div className="space-y-6 p-5 md:p-6 bg-fg/80 backdrop-blur-xl rounded-3xl border border-line shadow-2xl hover:bg-fg/[0.05] transition-colors group">
              <div className="p-4 bg-positive/20 rounded-2xl w-fit text-positive group-hover:scale-110 transition-transform">
                <Activity size={24} />
              </div>
              <h3 className="text-2xl font-sans text-surface font-semibold">Real-time Pulse</h3>
              <ProtectedText variant="body" className="text-sm text-surface/90 leading-relaxed">
                Our pipeline processes environmental stressors in real-time, providing immediate feedback on how urban policy impacts reef calcification and species richness.
              </ProtectedText>
            </div>
            <div className="space-y-6 p-5 md:p-6 bg-fg/80 backdrop-blur-xl rounded-3xl border border-line shadow-2xl hover:bg-fg/[0.05] transition-colors group">
              <div className="p-4 bg-warning/20 rounded-2xl w-fit text-warning group-hover:scale-110 transition-transform">
                <Shield size={24} />
              </div>
              <h3 className="text-2xl font-sans text-surface font-semibold">Policy Simulation</h3>
              <ProtectedText variant="body" className="text-sm text-surface/90 leading-relaxed">
                Policy simulation allows stakeholders to evaluate intervention scenarios, modeling the long-term effects of water taxes, marine protected areas, and infrastructure upgrades.
              </ProtectedText>
            </div>
          </section>
        </LegibilityLayer>

        {/* Philosophy Section */}
        <LegibilityLayer theme="dark" intensity="high">
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 items-center p-5 md:p-8 md:p-10 bg-fg/80 backdrop-blur-xl rounded-3xl border border-line shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-15">
              <img 
                src="https://storage.ning.com/topology/rest/1.0/file/get/31096067863?profile=original" 
                alt="Philosophy Background" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-fg via-fg/80 to-transparent" />
            </div>

            <div className="relative z-10 space-y-5 md:space-y-6">
              <div className="space-y-4">
                <span className="text-xs text-data font-bold px-3 py-1 bg-data/10 rounded-full">The Philosophy</span>
                <h2 className="text-3xl md:text-5xl font-serif tracking-tight text-surface">A Living Ledger of <br />Marine Health</h2>
              </div>
              <div className="space-y-6 text-surface leading-relaxed font-sans text-lg font-semibold">
                <ProtectedText variant="body">
                  We believe that the separation between city and sea is an illusion. Every drop of water consumed in the urban grid eventually finds its way to the reef, carrying with it the chemical signature of our society.
                </ProtectedText>
                <ProtectedText variant="body">
                  Data Reef Monitorium makes this invisible connection visible. By quantifying the "Human Echo," we provide the tools necessary for systemic accountability and regenerative governance.
                </ProtectedText>
              </div>
            </div>
            <div className="relative aspect-square rounded-3xl overflow-hidden border border-line shadow-2xl group z-10">
              <img 
                src="https://storage.ning.com/topology/rest/1.0/file/get/31123163484?profile=original" 
                alt="Reef Detail" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-data/10 mix-blend-overlay" />
            </div>
          </section>
        </LegibilityLayer>

        {/* Footer Info */}
        <LegibilityLayer theme="dark" intensity="low">
          <section className="pt-16 border-t border-line">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 p-5 md:p-6 bg-fg/90 backdrop-blur-xl rounded-3xl border border-line shadow-xl">
              <div className="space-y-2">
                <span className="block text-xs text-surface/60 font-bold">Version</span>
                <span className="block font-mono text-xs text-surface font-bold">v2.5.1-Stable</span>
              </div>
              <div className="space-y-2">
                <span className="block text-xs text-surface/60 font-bold">Last Update</span>
                <span className="block font-mono text-xs text-surface font-bold">March 2026</span>
              </div>
              <div className="space-y-2">
                <span className="block text-xs text-surface/60 font-bold">Data Source</span>
                <span className="block font-mono text-xs text-surface font-bold">Global Reef Network</span>
              </div>
              <div className="space-y-2">
                <span className="block text-xs text-surface/60 font-bold">Status</span>
                <span className="block font-mono text-xs text-positive font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-positive" />
                  Operational
                </span>
              </div>
            </div>
          </section>
        </LegibilityLayer>
      </div>
    </div>
  );
};
