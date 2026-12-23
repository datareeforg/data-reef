import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, Shield, Activity, Droplets, ArrowUpRight, Clock, MapPin, Tag, BarChart3 } from 'lucide-react';
import { AuthButton } from '../auth/AuthButton.tsx';
import { useNavigate, useLocation } from 'react-router-dom';
import { DiscoveryModal } from '../modals/DiscoveryModal.tsx';

interface CommandCenterProps {
  activeSection: string;
  globalMetrics: any;
  showScrollTop: boolean;
  timeState?: number;
  onTimeChange?: (val: number) => void;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({ 
  activeSection, 
  globalMetrics, 
  showScrollTop,
  timeState = 0.5,
  onTimeChange
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isDashboardHovered, setIsDashboardHovered] = useState(false);
  const [discoveryType, setDiscoveryType] = useState<'location' | 'topic' | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string>('Global');
  const [selectedTopic, setSelectedTopic] = useState<string>('All Topics');
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  const isProfilePage = location.pathname === '/profile';
  const isDashboardPage = location.pathname === '/dashboard';

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'hero', label: 'Surface', anchor: 'hero' },
    { id: 'city', label: 'Shoreline', anchor: 'city' },
    { id: 'ocean', label: 'Pulse', anchor: 'ocean' },
    { id: 'biodiversity', label: 'Library', anchor: 'biodiversity' },
    { id: 'reef', label: 'Reef', anchor: 'reef' },
    { id: 'echo', label: 'Governance', anchor: 'echo' },
  ];

  const handleMouseEnter = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setIsDashboardHovered(true);
  };

  const handleMouseLeave = () => {
    hoverTimerRef.current = setTimeout(() => {
      setIsDashboardHovered(false);
    }, 2500);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed dock-bottom left-0 w-full z-[100] pl-8 pr-24 pointer-events-none hidden md:block">
      <div className="max-w-7xl mx-auto flex items-end justify-between gap-8">
        
        {/* Left Side: Auth & Metrics & Time */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="pointer-events-auto flex items-center gap-6"
        >
          <AuthButton />

          {!isProfilePage && (
            <div 
              className="relative group/dash"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              {/* Floating Controls */}
              <AnimatePresence>
                {isDashboardHovered && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: -50, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.9 }}
                    className="absolute left-0 right-0 flex justify-center gap-2 pointer-events-auto"
                  >
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setDiscoveryType('location');
                      }}
                      className="bg-surface/90 backdrop-blur-xl border border-line rounded-full px-4 py-2 shadow-xl flex items-center gap-2 hover:bg-accent hover:text-surface transition-all group/btn"
                    >
                      <MapPin size={12} className="text-accent group-hover/btn:text-surface" />
                      <span className="text-xs font-bold">Location</span>
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setDiscoveryType('topic');
                      }}
                      className="bg-surface/90 backdrop-blur-xl border border-line rounded-full px-4 py-2 shadow-xl flex items-center gap-2 hover:bg-accent hover:text-surface transition-all group/btn"
                    >
                      <Tag size={12} className="text-accent group-hover/btn:text-surface" />
                      <span className="text-xs font-bold">Topic</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div 
                onClick={() => navigate(`/dashboard?location=${encodeURIComponent(selectedLocation)}&topic=${encodeURIComponent(selectedTopic)}`)}
                whileHover={{ scale: 1.05, width: 'auto' }}
                whileTap={{ scale: 0.98 }}
                className={`bg-surface/80 backdrop-blur-xl border border-line rounded-full shadow-2xl flex items-center cursor-pointer hover:bg-fg/5 transition-all duration-500 overflow-hidden ${isDashboardHovered ? 'px-6 py-3 gap-6' : 'p-3 gap-0'}`}
              >
                {!isDashboardHovered ? (
                  <div className="flex items-center justify-center w-6 h-6">
                    <BarChart3 size={18} className="text-accent" />
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <Activity size={10} className="text-positive" />
                        <span className="text-xs text-muted font-bold">Resilience</span>
                        <span className="text-xs font-mono text-positive font-bold ml-auto">{Math.round(globalMetrics.systemResilience * 100)}%</span>
                      </div>
                      <div className="w-20 h-1 bg-fg/10 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${globalMetrics.systemResilience * 100}%` }}
                          className="h-full bg-positive"
                        />
                      </div>
                    </div>
                    <div className="w-px h-6 bg-fg/10" />
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <Droplets size={10} className="text-negative" />
                        <span className="text-xs text-muted font-bold">Pressure</span>
                        <span className="text-xs font-mono text-negative font-bold ml-auto">{Math.round(globalMetrics.cumulativePressure * 100)}%</span>
                      </div>
                      <div className="w-20 h-1 bg-fg/10 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${globalMetrics.cumulativePressure * 100}%` }}
                          className="h-full bg-negative"
                        />
                      </div>
                    </div>
                    <div className="ml-2 opacity-0 group-hover/dash:opacity-100 transition-opacity">
                      <ArrowUpRight size={12} className="text-muted" />
                    </div>
                  </>
                )}
              </motion.div>
            </div>
          )}

          <DiscoveryModal 
            isOpen={discoveryType !== null}
            onClose={() => setDiscoveryType(null)}
            type={discoveryType || 'location'}
            selectedValue={discoveryType === 'location' ? selectedLocation : selectedTopic}
            onSelect={(val) => {
              if (discoveryType === 'location') setSelectedLocation(val);
              else setSelectedTopic(val);
            }}
          />
        </motion.div>

        {/* Center: Navigation */}
        <AnimatePresence>
          {isVisible && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              className="pointer-events-auto bg-surface/80 backdrop-blur-xl p-2 rounded-full scholarly-border shadow-2xl border border-line flex items-center gap-1 max-w-[calc(100vw-22rem)] overflow-x-auto [scrollbar-width:none]"
            >
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.anchor)}
                    className={`
                      px-3 xl:px-5 py-2 shrink-0 rounded-full transition-all duration-500 text-xs relative group
                      ${isActive 
                        ? 'bg-accent dark:bg-data text-surface' 
                        : 'text-muted hover:text-accent hover:bg-fg/5'
                      }
                    `}
                  >
                    <span className="relative z-10">{item.label}</span>
                    {isActive && (
                      <motion.div 
                        layoutId="activeNav"
                        className="absolute inset-0 bg-accent dark:bg-data rounded-full -z-0"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right Side: Scroll to Top & Brand */}
        <div className="flex items-center gap-4">
          <AnimatePresence>
            {showScrollTop && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="pointer-events-auto p-4 bg-surface/80 backdrop-blur-xl border border-line rounded-full hover:bg-accent hover:text-surface transition-all shadow-2xl text-accent"
              >
                <ChevronUp size={20} />
              </motion.button>
            )}
          </AnimatePresence>

          <div className="pointer-events-auto flex items-center gap-3 group/status relative cursor-help">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Shield size={18} className="text-accent dark:text-data opacity-80 group-hover/status:opacity-100 transition-opacity" />
                <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-positive border-2 border-surface animate-pulse" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-muted dark:text-data/40 group-hover/status:text-muted transition-colors">
                  Data Reef Ecosystem
                </span>
                <span className="text-xs text-positive/60">System Active</span>
              </div>
            </div>
            
            {/* Hover Information Bubble */}
            <div className="absolute bottom-full right-0 mb-6 w-56 p-5 bg-surface/95 backdrop-blur-2xl scholarly-border rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] opacity-0 group-hover/status:opacity-100 translate-y-2 group-hover/status:translate-y-0 transition-all duration-300 pointer-events-none">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted">Network Status</span>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-positive" />
                    <span className="text-xs text-positive font-bold">Online</span>
                  </div>
                </div>
                <div className="h-px w-full bg-fg/5" />
                <p className="text-xs font-sans text-muted leading-relaxed font-semibold">
                  The Data Reef Ecosystem is a decentralized monitoring network quantifying the metabolic resilience of global coral architectures.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <Clock size={10} className="text-muted" />
                  <span className="text-xs text-muted">Last Sync: Just Now</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
