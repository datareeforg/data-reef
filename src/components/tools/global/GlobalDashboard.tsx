/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Maximize2, 
  RefreshCw, 
  Layers,
  LayoutDashboard,
  Bell,
  Search,
  User,
  Users,
  Microscope,
  FileText,
  Globe,
  Wifi,
  WifiOff,
  Send,
  X,
  CheckCircle2
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { DashboardMain } from './GlobalDashboardPages.tsx';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth as firebaseAuth } from '../../../firebase.ts';
import { onAuthStateChanged } from 'firebase/auth';
import { researchLandmarks, generateVisionSpec, LandmarkInfo } from '../../../services/dashboard/landmarkService.ts';
import { generatePanoramicHero } from '../../../services/dashboard/imageGenerationService.ts';
import { setItem, getItem } from '../../../services/dashboard/cacheManager.ts';
import { ReefAlertCenter } from './ReefAlertCenter.tsx';
import { MetricState, GlobalMetrics } from '../../../types.ts';
import { Metric } from '../../../services/dashboard/globalData.ts';

interface GlobalDashboardProps {
  metrics?: Record<string, MetricState>;
  globalMetrics?: GlobalMetrics;
}

export const GlobalDashboard: React.FC<GlobalDashboardProps> = ({ metrics, globalMetrics }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedCountry, setSelectedCountry] = useState('Guam');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [user, setUser] = useState<any>(null);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [joinStatus, setJoinStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  // Hero Image State
  const [heroImage, setHeroImage] = useState<string>(`https://picsum.photos/seed/${selectedCountry}-aerial-landmark/1920/1080`);
  const [isGeneratingHero, setIsGeneratingHero] = useState(false);
  const [activeLandmark, setActiveLandmark] = useState<LandmarkInfo | null>(null);
  const [countryMetrics, setCountryMetrics] = useState<{ name: string; metrics: Metric[] } | undefined>();
  const handleCountryMetrics = React.useCallback((name: string, list: Metric[]) => {
    setCountryMetrics({ name, metrics: list });
  }, []);

  useEffect(() => {
    const loadHero = async () => {
      const cacheKey = `hero-image-${selectedCountry}`;
      const cached = await getItem(cacheKey);
      
      if (cached) {
        setHeroImage(cached.imageUrl);
        setActiveLandmark(cached.landmark);
        return;
      }

      // If not cached, trigger generation
      setIsGeneratingHero(true);
      try {
        const landmarks = await researchLandmarks(selectedCountry);
        if (landmarks.length > 0) {
          const landmark = landmarks[0]; // Pick primary landmark
          setActiveLandmark(landmark);
          const spec = await generateVisionSpec(selectedCountry, landmark.name);
          const gen = await generatePanoramicHero(spec.prompt);
          
          setHeroImage(gen.imageUrl);
          await setItem(cacheKey, { imageUrl: gen.imageUrl, landmark });
        }
      } catch (err) {
        console.error("Hero generation failed:", err);
      } finally {
        setIsGeneratingHero(false);
      }
    };

    loadHero();
  }, [selectedCountry]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, (u) => {
      setUser(u);
    });

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setJoinStatus('submitting');
    try {
      await addDoc(collection(db, 'humanInTheLoopSignups'), {
        userId: user.uid,
        email: user.email,
        location: selectedCountry,
        appliedAt: serverTimestamp(),
        status: 'pending'
      });
      setJoinStatus('success');
      setTimeout(() => {
        setShowJoinForm(false);
        setJoinStatus('idle');
      }, 3000);
    } catch (err) {
      console.error('Error joining team:', err);
      setJoinStatus('idle');
    }
  };
  
  // View synchronization with query params and path
  const searchParams = new URLSearchParams(location.search);
  const [activeTab, setActiveTab] = useState('intelligence');
  
  const getInitialView = () => {
    if (location.pathname.includes('/sdg')) return 'UN SDGs';
    if (location.pathname.includes('/reef')) return 'Reef Data';
    return searchParams.get('view') || 'Global';
  };
  
  const [dashboardView, setDashboardView] = useState(getInitialView());

  return (
    <div className="fixed inset-0 z-[100] bg-surface flex flex-col pt-16 overflow-hidden">
      {/* Native App Header */}
      <div className="h-14 md:h-16 bg-raised/80 backdrop-blur-3xl border-b border-line px-3 md:px-8 flex items-center justify-between no-print shadow-2xl">
        <div className="flex items-center gap-3 md:gap-6 min-w-0">
          <button 
            aria-label="Back to Monitorium"
            onClick={() => navigate('/tools/monitorium')}
            className="flex items-center gap-2 text-xs text-data/60 hover:text-data transition-all group"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            <span className="hidden md:inline">Monitorium</span>
          </button>
          
          <div className="h-6 w-px bg-fg/10 hidden md:block" />
          
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex w-9 h-9 rounded-xl bg-data/10 flex items-center justify-center border border-data/20">
              <Globe size={20} className="text-data" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-fg font-bold leading-none">Global Sustainability</span>
              <span className="hidden md:block text-xs text-muted mt-1">SIDS Intelligence Mesh</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-8">
           <div className="hidden lg:flex items-center gap-3 bg-fg/5 px-4 py-2 rounded-full border border-line">
              <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-positive animate-pulse' : 'bg-negative'}`} />
              <span className={`text-xs ${isOnline ? 'text-positive/80' : 'text-negative/80'}`}>
                {isOnline ? 'Native Runtime: OK' : 'Runtime Offline'}
              </span>
           </div>

           <div className="flex items-center gap-4">
             <ReefAlertCenter metrics={metrics} globalMetrics={globalMetrics} country={countryMetrics} />
             <button 
               onClick={() => window.open(window.location.href, '_blank')}
               className="p-2 text-muted hover:text-fg transition-colors"
             >
               <Maximize2 size={18} />
             </button>
           </div>
        </div>
      </div>

      {/* Main App Content - Scrollable container */}
      <div className="flex-1 overflow-y-auto custom-scrollbar bg-transparent">
        {/* Cover Section */}
        <div className="relative min-h-[260px] md:min-h-[340px] py-8 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-surface/40 to-surface z-10" />
          
          <AnimatePresence mode="wait">
            <motion.div
              key={heroImage}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 0.6, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="absolute inset-0"
            >
              <img 
                src={heroImage}
                className={`w-full h-full object-cover grayscale-[20%] contrast-[110%] ${isGeneratingHero ? 'blur-2xl scale-110' : 'blur-0 scale-100 transition-all duration-[3000ms]'}`}
                referrerPolicy="no-referrer"
                alt="AI Generated Territorial Panorama"
              />
            </motion.div>
          </AnimatePresence>

          <div className="relative z-20 text-center space-y-3 px-4 max-w-5xl">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="px-4 py-1.5 bg-data/10 border border-data/20 rounded-full inline-flex items-center gap-2 backdrop-blur-md"
            >
              <div className={`w-1.5 h-1.5 rounded-full ${isGeneratingHero ? 'bg-warning animate-bounce' : 'bg-data'}`} />
              <span className="text-xs text-data font-bold">
                {isGeneratingHero ? 'Neural Vision Synthesis in Progress...' : 'Ultra-HD Territory Surveillance'}
              </span>
            </motion.div>

            <div className="relative">
              <h1 className="text-[clamp(2.75rem,10vw,6rem)] font-serif text-fg leading-none tracking-tight">
                {selectedCountry}
              </h1>
              {activeLandmark && !isGeneratingHero && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="mt-3 mx-auto w-max bg-data/10 backdrop-blur-3xl border border-data/30 px-4 py-2 rounded-xl flex items-center gap-3 shadow-2xl"
                >
                  <Microscope size={14} className="text-data" />
                  <div className="text-left">
                    <div className="text-xs text-muted leading-none mb-1">Optical Focus</div>
                    <div className="text-xs text-data font-bold leading-none">{activeLandmark.name}</div>
                  </div>
                </motion.div>
              )}
            </div>

            <p className="text-fg font-sans text-lg md:text-xl opacity-90 pt-1 font-semibold">Sustainability Readiness Index / 2026</p>
            
            <div className="pt-3">
              {user ? (
                <button 
                  onClick={() => setShowJoinForm(true)}
                  className="px-5 py-2.5 bg-fg/10 hover:bg-fg/20 backdrop-blur-xl border border-line rounded-2xl text-xs font-bold text-fg transition-all hover:scale-105 active:scale-95 flex items-center gap-3 mx-auto"
                >
                  <Users size={18} />
                  Join Human in the Loop Team for {selectedCountry}
                </button>
              ) : (
                <p className="text-muted text-xs">Sign in to participate in regional verification</p>
              )}
            </div>
          </div>
        </div>

        {/* Join Team Modal */}
        <AnimatePresence>
          {showJoinForm && (
            <div className="fixed inset-0 z-[600] flex items-center justify-center p-6 bg-surface/90 backdrop-blur-2xl">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-raised border border-data/20 w-full max-w-md rounded-2xl p-5 md:p-6 relative shadow-[0_30px_100px_rgba(0,0,0,0.8)]"
              >
                <button 
                  onClick={() => setShowJoinForm(false)}
                  className="absolute top-8 right-8 text-muted hover:text-fg transition-colors"
                >
                  <X size={20} />
                </button>

                <div className="space-y-5 md:space-y-6">
                  <div className="text-center space-y-2">
                    <div className="w-16 h-16 bg-data/10 rounded-2xl flex items-center justify-center border border-data/20 mx-auto mb-4">
                      <Users size={32} className="text-data" />
                    </div>
                    <h2 className="text-2xl font-sans text-fg underline decoration-data/30 underline-offset-8 font-semibold">Join the Vanguard</h2>
                    <p className="text-xs text-muted">Apply for {selectedCountry} oversight</p>
                  </div>

                  {joinStatus === 'success' ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center gap-4">
                      <div className="w-20 h-20 bg-positive/10 rounded-full flex items-center justify-center border border-positive/20">
                        <CheckCircle2 size={40} className="text-positive" />
                      </div>
                      <div>
                        <h4 className="text-fg font-bold text-lg">Application Transmitted</h4>
                        <p className="text-muted text-sm font-sans mt-1 font-semibold">Our coordinators will reach out shortly.</p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleJoinTeam} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs text-muted block ml-2">Authenticated Identity</label>
                        <div className="w-full bg-fg/5 border border-line rounded-xl px-4 py-3 text-sm text-muted font-mono">
                          {user?.email}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs text-muted block ml-2">Territorial Focus</label>
                        <div className="w-full bg-fg/5 border border-line rounded-xl px-4 py-3 text-sm text-muted font-mono">
                          {selectedCountry}
                        </div>
                      </div>
                      <button 
                        type="submit"
                        disabled={joinStatus === 'submitting'}
                        className="w-full py-4 bg-data hover:bg-data text-fg rounded-xl text-xs font-bold transition-all shadow-xl  flex items-center justify-center gap-3"
                      >
                        {joinStatus === 'submitting' ? (
                          <RefreshCw size={16} className="animate-spin" />
                        ) : <Send size={16} />}
                        {joinStatus === 'submitting' ? 'Transmitting...' : 'Submit Application'}
                      </button>
                    </form>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="max-w-7xl mx-auto px-3 md:px-8 py-6 md:py-10 pb-24">
          {activeTab === 'intelligence' && (
            <DashboardMain 
              selectedCountry={selectedCountry} 
              onCountryChange={setSelectedCountry} 
              dashboardView={dashboardView}
              setDashboardView={setDashboardView}
              onMetricsLoaded={handleCountryMetrics}
            />
          )}

        </div>
      </div>

      {/* Styled Background Element */}
      <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] -left-[10%] w-[40%] h-[40%] bg-data/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[10%] -right-[10%] w-[30%] h-[30%] bg-data/5 blur-[120px] rounded-full" />
      </div>
    </div>
  );
};
