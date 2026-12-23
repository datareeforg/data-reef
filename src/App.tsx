/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, lazy, Suspense } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { useSafeScroll } from './utils/useSafeScroll.ts';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useMetricPipeline } from './hooks/useMetricPipeline.ts';
import { auth, completeEmailSignIn } from './firebase.ts';
import { useAuth } from './hooks/useAuth.ts';
import { User } from 'firebase/auth';
import { MetricState, UserProfile } from './types.ts';
import { X, Loader2, Globe, Check } from 'lucide-react';
import { TopBar } from './components/navigation/TopBar.tsx';
import { CommandCenter } from './components/navigation/CommandCenter.tsx';
import { MotionErrorBoundary } from './components/core/MotionErrorBoundary.tsx';
import { ZoomProvider, ZoomSurface } from './contexts/ZoomContext.tsx';
import { LoadingFallback } from './components/core/LoadingFallback.tsx';
import { VideoLayer } from './components/immersive/VideoLayer.tsx';
import { AudioLayer } from './components/immersive/AudioLayer.tsx';
import { DataSidebar } from './components/sidebar/DataSidebar.tsx';
import { MAPBOX_TOKEN } from '../env.js';

// Lazy load heavy components
const EnvironmentalBackground = lazy(() => import('./components/layers/EnvironmentalBackground.tsx').then(m => ({ default: m.EnvironmentalBackground })));
const ScholarlyAtmosphericLayer = lazy(() => import('./components/layers/ScholarlyAtmosphericLayer.tsx').then(m => ({ default: m.ScholarlyAtmosphericLayer })));
const ScenarioComparison = lazy(() => import('./components/simulation/ScenarioComparison.tsx').then(m => ({ default: m.ScenarioComparison })));
const VisionAnalyzer = lazy(() => import('./components/systems/VisionAnalyzer.tsx').then(m => ({ default: m.VisionAnalyzer })));
const PolicyLevers = lazy(() => import('./components/controls/PolicyLevers.tsx').then(m => ({ default: m.PolicyLevers })));
const SearchAgent = lazy(() => import('./components/tools/SearchAgent.tsx').then(m => ({ default: m.SearchAgent })));

const Surface = lazy(() => import('./components/tools/surface/Surface.tsx').then(m => ({ default: m.Surface })));

const AdminDashboard = lazy(() => import('./components/pages/AdminDashboard.tsx').then(m => ({ default: m.AdminDashboard })));

// Lazy load pages
const HomePage = lazy(() => import('./components/pages/HomePage.tsx').then(m => ({ default: m.HomePage })));
const SectionPage = lazy(() => import('./components/pages/SectionPage.tsx').then(m => ({ default: m.SectionPage })));
const LibraryPage = lazy(() => import('./components/pages/LibraryPage.tsx').then(m => ({ default: m.LibraryPage })));
const TermsPage = lazy(() => import('./components/pages/TermsPage.tsx').then(m => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import('./components/pages/PrivacyPage.tsx').then(m => ({ default: m.PrivacyPage })));
const SitemapPage = lazy(() => import('./components/pages/SitemapPage.tsx').then(m => ({ default: m.SitemapPage })));
const ProfilePage = lazy(() => import('./components/pages/ProfilePage.tsx').then(m => ({ default: m.ProfilePage })));
const MonitorsPage = lazy(() => import('./components/pages/MonitorsPage.tsx').then(m => ({ default: m.MonitorsPage })));
const AboutPage = lazy(() => import('./components/pages/AboutPage.tsx').then(m => ({ default: m.AboutPage })));
const ToolsPage = lazy(() => import('./components/pages/ToolsPage.tsx').then(m => ({ default: m.ToolsPage })));
const SurfaceToolPage = lazy(() => import('./components/pages/SurfaceToolPage.tsx').then(m => ({ default: m.SurfaceToolPage })));
const DashboardPage = lazy(() => import('./components/pages/DashboardPage.tsx'));
const OnboardingPage = lazy(() => import('./components/pages/OnboardingPage.tsx').then(m => ({ default: m.OnboardingPage })));
const Footer = lazy(() => import('./components/navigation/Footer.tsx').then(m => ({ default: m.Footer })));
const MobileNav = lazy(() => import('./components/navigation/MobileNav.tsx').then(m => ({ default: m.MobileNav })));
const LegibilityDebugToggle = lazy(() => import('./components/core/LegibilitySystem.tsx').then(m => ({ default: m.LegibilityDebugToggle })));

const ObservatoryHub = lazy(() => import('./components/pages/ObservatoryHub.tsx').then(m => ({ default: m.ObservatoryHub })));
const ToolFrame = lazy(() => import('./components/tools/ToolFrame.tsx').then(m => ({ default: m.ToolFrame })));
const GlobalDashboard = lazy(() => import('./components/tools/global/GlobalDashboard.tsx').then(m => ({ default: m.GlobalDashboard })));

const PresenceOverlay = lazy(() => import('./components/collaboration/PresenceOverlay.tsx').then(m => ({ default: m.PresenceOverlay })));

function AppContent() {
  const { scrollYProgress } = useSafeScroll();
  const [progress, setProgress] = useState(0);
  const { metrics, policies, togglePolicy, globalMetrics } = useMetricPipeline();
  const { user, profile, loading: authLoading, updateProfile } = useAuth();
  const [activeMetric, setActiveMetric] = useState<MetricState | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInterventionModalOpen, setIsInterventionModalOpen] = useState(false);
  const [isVisionOpen, setIsVisionOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('pref_theme') as 'light' | 'dark') || 'dark';
  });
  const [activeSection, setActiveSection] = useState('hero');
  const [isDebugMode, setIsDebugMode] = useState(false);
  
  // PWA-4: Service Worker update reload and offline banners
  const [swUpdateEvent, setSwUpdateEvent] = useState<{ reload: () => void } | null>(null);
  const [showOfflineToast, setShowOfflineToast] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleUpdate = (e: any) => {
      console.log('[PWA EVENT] Update caught inside AppContent:', e.detail);
      setSwUpdateEvent(e.detail);
    };
    const handleOffline = () => {
      console.log('[PWA EVENT] Offline ready caught inside AppContent');
      setShowOfflineToast(true);
      setTimeout(() => setShowOfflineToast(false), 5000);
    };

    window.addEventListener('pwa-update-available', handleUpdate);
    window.addEventListener('pwa-offline-ready', handleOffline);
    return () => {
      window.removeEventListener('pwa-update-available', handleUpdate);
      window.removeEventListener('pwa-offline-ready', handleOffline);
    };
  }, []);

  useEffect(() => {
    completeEmailSignIn();
  }, []);

  useEffect(() => {
    (window as any).openInterventionModal = () => setIsInterventionModalOpen(true);
    (window as any).openVisionAnalyzer = () => setIsVisionOpen(true);
  }, []);

  useEffect(() => {
    // Redirect to profile on first sign in
    if (user && location.pathname === '/') {
      // Check if it was a fresh login (this is a bit tricky without more state, 
      // but let's assume we want to nudge them to profile if it's incomplete)
      if (!profile?.displayName || !profile?.photoURL) {
        // navigate('/profile'); // Disabled for now to avoid annoying redirects
      }
    }
  }, [user, profile, location.pathname]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 1000);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    return scrollYProgress.on('change', (v) => setProgress(v));
  }, [scrollYProgress]);

  // Bidirectional sync for user preferences with Firestore
  useEffect(() => {
    if (user && profile) {
      const fbPrefs = profile.preferences || {};
      const localTheme = localStorage.getItem('pref_theme') as 'light' | 'dark' || 'dark';
      
      let needsFirestoreUpdate = false;
      const updatedPrefs = { ...fbPrefs };
      
      if (fbPrefs.theme) {
        if (fbPrefs.theme !== theme) {
          setTheme(fbPrefs.theme);
          localStorage.setItem('pref_theme', fbPrefs.theme);
        }
      } else {
        updatedPrefs.theme = localTheme;
        needsFirestoreUpdate = true;
      }
      
      if (needsFirestoreUpdate) {
        updateProfile({ preferences: updatedPrefs });
      }
    }
  }, [user, profile]);

  const handleMetricFocus = (metric: MetricState) => {
    setActiveMetric(metric);
    setIsSidebarOpen(true);
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('pref_theme', nextTheme);
    if (user && profile) {
      updateProfile({
        preferences: {
          ...(profile.preferences || {}),
          theme: nextTheme
        }
      });
    }
  };

  useEffect(() => {
    // Sync environment variables to localStorage for the Surface tool iframe
    const tokens = {
      ws_token_mapbox: MAPBOX_TOKEN,
      ws_token_google_maps: undefined
    };

    Object.entries(tokens).forEach(([key, value]) => {
      if (value && !localStorage.getItem(key)) {
        localStorage.setItem(key, value);
      }
    });
  }, []);

  return (
    <main className="relative bg-transparent min-h-screen selection:bg-accent/20 transition-colors duration-500">
      <Suspense fallback={null}>
        <PresenceOverlay />
        <VideoLayer reefHealthIndex={globalMetrics.reefHealthIndex} />
        <AudioLayer reefHealthIndex={globalMetrics.reefHealthIndex} systemicStress={globalMetrics.cumulativePressure} />
        <EnvironmentalBackground 
          isMetricActive={!!activeMetric} 
          theme={theme} 
          turbidity={metrics.oceanTurbidity?.value}
          algalBloom={metrics.algalBloom?.value}
        />
        {location.pathname === '/' && (
        <ScholarlyAtmosphericLayer 
          theme={theme}
          turbidity={metrics.oceanTurbidity?.value}
          algalBloom={metrics.algalBloom?.value}
          reefHealthIndex={globalMetrics.reefHealthIndex}
        />
        )}
      </Suspense>
      
      <TopBar 
        theme={theme} 
        toggleTheme={toggleTheme} 
        onOpenSidebar={() => setIsSidebarOpen(true)} 
        globalMetrics={globalMetrics}
        profile={profile}
      />

      <Suspense fallback={<LoadingFallback />}>
        <MotionErrorBoundary componentName="Routes">
          <ZoomSurface>
            <Routes location={location}>
                <Route path="/" element={
                  <HomePage 
                    progress={progress}
                    metrics={metrics}
                    policies={policies}
                    togglePolicy={togglePolicy}
                    globalMetrics={globalMetrics}
                    handleMetricFocus={handleMetricFocus}
                    activeSection={activeSection}
                    setActiveSection={setActiveSection}
                    setIsInterventionModalOpen={setIsInterventionModalOpen}
                    setIsComparing={setIsComparing}
                    showScrollTop={showScrollTop}
                    isMetricActive={!!activeMetric}
                    debug={isDebugMode}
                  />
                } />
                <Route path="/surface" element={<Surface />} />
                <Route path="/shoreline" element={<SectionPage title="The Shoreline" bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31082445267?profile=original" />} />
                <Route path="/pulse" element={<SectionPage title="The Pulse" bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31082445663?profile=original" />} />
                <Route path="/library" element={<LibraryPage metrics={metrics} onMetricFocus={handleMetricFocus} />} />
                <Route path="/reef" element={
                  <SectionPage 
                    title="The Reef" 
                    bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31123163484?profile=original" 
                    parallaxLayers={{
                      bg: "https://images.unsplash.com/photo-1546026423-cc0643f232c2?auto=format&fit=crop&q=80&w=1920",
                      mg: "https://images.unsplash.com/photo-1582967788606-a171c1080cb0?auto=format&fit=crop&q=80&w=1920",
                      fg: "https://images.unsplash.com/photo-1682687220063-4742bd7fd53c?auto=format&fit=crop&q=80&w=1920"
                    }}
                    annotations={[
                      { id: 'ACRO-01', x: 25, y: 45, label: 'Acropora cervicornis', description: 'Staghorn coral exhibiting partial bleaching', layer: 'mg' },
                      { id: 'FLOW-02', x: 65, y: 30, label: 'Benthic Current Flux', description: 'Laminar flow at 0.12m/s', layer: 'bg' },
                      { id: 'ANTH-03', x: 80, y: 70, label: 'Anthropogenic Debris', description: 'Macro-plastic accumulation in crevice', layer: 'fg' }
                    ]}
                  />
                } />
                <Route path="/tools" element={<ToolsPage />} />
                <Route path="/surface-tool" element={<SurfaceToolPage />} />
                <Route path="/data-reef" element={<SectionPage title="Data Reef" bgImage="https://picsum.photos/seed/reef-echo/1920/1080" />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/sitemap" element={<SitemapPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/monitors" element={<MonitorsPage />} />
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/tools/monitorium" element={<ObservatoryHub />} />
                <Route path="/tools/monitorium/global" element={<GlobalDashboard metrics={metrics} globalMetrics={globalMetrics} />} />
                <Route path="/tools/monitorium/surface" element={<Surface />} />
                <Route path="/tools/monitorium/reef" element={<GlobalDashboard metrics={metrics} globalMetrics={globalMetrics} />} />
                <Route path="/tools/monitorium/sdg" element={<GlobalDashboard metrics={metrics} globalMetrics={globalMetrics} />} />
                <Route path="/tools/observatory" element={<Navigate to="/tools/monitorium" replace />} />
                <Route path="/tools/observatory/global" element={<Navigate to="/tools/monitorium/global" replace />} />
                <Route path="/tools/observatory/surface" element={<Navigate to="/tools/monitorium/surface" replace />} />
                <Route path="/tools/observatory/reef" element={<Navigate to="/tools/monitorium/reef" replace />} />
                <Route path="/tools/observatory/sdg" element={<Navigate to="/tools/monitorium/sdg" replace />} />
                <Route path="/admin" element={<AdminDashboard />} />
              </Routes>
            </ZoomSurface>
          </MotionErrorBoundary>
        </Suspense>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>

      <CommandCenter 
        activeSection={activeSection} 
        globalMetrics={globalMetrics} 
        showScrollTop={showScrollTop}
      />

      <AnimatePresence>
        {isVisionOpen && (
          <Suspense fallback={null}>
            <MotionErrorBoundary componentName="VisionAnalyzer">
              <VisionAnalyzer />
            </MotionErrorBoundary>
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isInterventionModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-5 md:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsInterventionModalOpen(false)}
              className="absolute inset-0 bg-fg/60 backdrop-blur-md"
            />
            <MotionErrorBoundary componentName="InterventionModal">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative bg-surface w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
              >
                <div className="p-5 md:p-8 border-b border-line flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="text-xs text-muted">Policy Deployment</span>
                    <h2 className="text-4xl font-serif text-fg leading-none">System Interventions</h2>
                  </div>
                  <button onClick={() => setIsInterventionModalOpen(false)} className="p-4 hover:bg-fg/5 rounded-full text-muted">
                    <X size={24} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-5 md:p-8 custom-scrollbar">
                  <Suspense fallback={<LoadingFallback />}>
                    <PolicyLevers 
                      policies={policies} 
                      onToggle={togglePolicy} 
                      onCompare={() => setIsComparing(true)}
                    />
                  </Suspense>
                </div>
              </motion.div>
            </MotionErrorBoundary>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isComparing && (
          <Suspense fallback={<LoadingFallback />}>
            <MotionErrorBoundary componentName="ScenarioComparison">
              <ScenarioComparison 
                currentMetrics={metrics}
                currentPolicies={policies}
                onClose={() => setIsComparing(false)}
              />
            </MotionErrorBoundary>
          </Suspense>
        )}
      </AnimatePresence>

      <Suspense fallback={null}>
        <DataSidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
          onOpenSearch={() => setIsSearchOpen(true)}
          activeMetric={activeMetric}
          metrics={metrics}
          policies={policies}
          onTogglePolicy={togglePolicy}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      </Suspense>

      <Suspense fallback={null}>
        <SearchAgent 
          isOpen={isSearchOpen} 
          onClose={() => setIsSearchOpen(false)} 
        />
      </Suspense>

      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>

      {/[?&]debug\b/.test(window.location.href) && (
        <Suspense fallback={null}>
          <LegibilityDebugToggle onToggle={setIsDebugMode} />
        </Suspense>
      )}

      {/* PWA Update & Offline Toasts (PWA-4) */}
      <AnimatePresence>
        {swUpdateEvent && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 left-6 z-[999] max-w-sm bg-surface text-fg p-6 rounded-2xl shadow-2xl border border-data/30 flex flex-col gap-4 font-sans"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-data/10 rounded-xl text-data">
                <Globe size={18} className="animate-spin" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-fg">Platform Update Available</h4>
                <p className="text-xs text-muted leading-relaxed">
                  A fresh deployment of Data Reef is waiting. Reload now to synchronize your telemetry.
                </p>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button 
                type="button"
                onClick={() => setSwUpdateEvent(null)}
                className="px-3.5 py-2 text-xs hover:bg-fg/5 rounded-xl text-muted hover:text-fg transition-colors"
              >
                Dismiss
              </button>
              <button 
                type="button"
                onClick={() => {
                  console.log('User confirmed update, executing reload...');
                  swUpdateEvent.reload();
                }}
                className="px-3.5 py-2 text-xs bg-data text-surface font-medium rounded-xl hover:bg-data transition-colors"
              >
                Reload Now
              </button>
            </div>
          </motion.div>
        )}

        {showOfflineToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 left-6 z-[999] max-w-sm bg-surface text-fg p-4 rounded-xl shadow-2xl border border-positive/30 flex items-center gap-3 font-sans"
          >
            <div className="p-2.5 bg-positive/10 rounded-lg text-positive">
              <Check size={16} />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-fg">Observatory Offline Ready</h4>
              <p className="text-xs text-muted leading-relaxed">
                Platform modules cached offline for synchronous telemetry exploration.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <ZoomProvider>
          <AppContent />
        </ZoomProvider>
      </Router>
    </MotionConfig>
  );
}




