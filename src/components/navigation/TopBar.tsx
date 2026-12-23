import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, ChevronRight, Languages, Activity, Droplets, Shield, Info, Microscope, User, WifiOff } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Avatar } from '../core/Avatar.tsx';
import { UserProfile } from '../../types.ts';
import { useNetworkStatus } from '../../hooks/useNetworkStatus.ts';
import { InstallAppButton } from '../core/InstallAppButton.tsx';
import { useWebsimAdmin } from '../../hooks/useWebsimAdmin.ts';

const LOGO_URL = "images/logos/3dbm2.png";

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ar', name: 'العربية' },
  { code: 'pt', name: 'Português' },
  { code: 'ru', name: 'Русский' },
];

interface TopBarProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onOpenSidebar: () => void;
  globalMetrics: any;
  profile?: UserProfile | null;
}

export const TopBar: React.FC<TopBarProps> = ({ 
  theme, 
  toggleTheme, 
  onOpenSidebar,
  globalMetrics,
  profile
}) => {
  const [isTranslateOpen, setIsTranslateOpen] = useState(false);
  const location = useLocation();
  const isOnline = useNetworkStatus();
  const { isAdmin: websimAdmin } = useWebsimAdmin();
  const isAdmin = websimAdmin || profile?.role === 'Admin';

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Onboarding', path: '/onboarding' },
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Tools', path: '/tools' },
    { name: 'About', path: '/about' },
    { name: 'Profile', path: '/profile' },
  ];

  return (
    <>
      <nav className={`fixed top-0 left-0 w-full z-[150] px-4 py-4 md:px-8 md:py-6 flex justify-between items-center transition-all duration-500 overflow-hidden ${
        theme === 'light' 
          ? 'text-surface' 
          : 'text-accent dark:text-data'
      }`}>
        {/* Realistic Water Background Layer */}
        <div className="absolute inset-0 z-[-1]">
          {/* Glass Base with Shading */}
          <div className={`absolute inset-0 backdrop-blur-2xl border-b transition-colors duration-500 ${
            theme === 'light' 
              ? 'bg-fg/80 border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]' 
              : 'bg-surface/40 border-line shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]'
          }`} />
          
          {/* Animated SVG Waves */}
          <div className="absolute inset-0 opacity-40 pointer-events-none">
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1440 100">
              <defs>
                <linearGradient id="water-wave-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="var(--color-data)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--color-data)" stopOpacity="0" />
                </linearGradient>
                <filter id="water-distort">
                  <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="3" result="noise" />
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale="20" />
                </filter>
              </defs>
              
              {/* Primary Wave */}
              <motion.path
                animate={{
                  d: [
                    "M0,0 Q360,40 720,0 T1440,0 V100 H0 Z",
                    "M0,0 Q360,20 720,0 T1440,0 V100 H0 Z",
                    "M0,0 Q360,40 720,0 T1440,0 V100 H0 Z"
                  ]
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                fill="url(#water-wave-grad)"
                filter="url(#water-distort)"
              />
              
              {/* Secondary Wave (Offset) */}
              <motion.path
                animate={{
                  d: [
                    "M0,0 Q360,20 720,0 T1440,0 V100 H0 Z",
                    "M0,0 Q360,50 720,0 T1440,0 V100 H0 Z",
                    "M0,0 Q360,20 720,0 T1440,0 V100 H0 Z"
                  ],
                  opacity: [0.3, 0.5, 0.3]
                }}
                transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                fill="url(#water-wave-grad)"
                filter="url(#water-distort)"
                className="mix-blend-overlay"
              />
            </svg>
          </div>

          {/* Surface Highlight (Realistic 3D Edge) */}
          <motion.div 
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" 
          />
          
          {/* Caustics Effect */}
        </div>

        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-4 group">
            <img 
              src={LOGO_URL} 
              alt="Data Reef" 
              className="h-10 w-auto transition-transform group-hover:scale-105" 
              referrerPolicy="no-referrer" 
            />
          </Link>

          {/* Main Navigation Links */}
          <div className="hidden lg:flex items-center gap-8 ml-4">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-xs font-bold transition-all hover:text-data ${
                    isActive 
                      ? 'text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]'
                      : theme === 'light' 
                        ? 'text-surface/70 hover:text-surface' 
                        : 'text-muted dark:text-white/70 hover:text-accent dark:hover:text-white'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* System Status Indicators */}
          <div className="hidden xl:flex items-center gap-6 ml-8 border-l border-line pl-8">
            <div className="flex items-center gap-2 group cursor-help" title="Reef Health Index">
              <Activity size={14} className="text-positive" />
              <div className="flex flex-col">
                <span className={`text-xs ${theme === 'light' ? 'text-surface/65' : 'text-muted dark:text-white/65'}`}>Health</span>
                <span className="text-xs font-mono text-positive font-bold">{Math.round(globalMetrics.reefHealthIndex * 100)}%</span>
              </div>
            </div>
            <div className="flex items-center gap-2 group cursor-help" title="Cumulative Pressure">
              <Droplets size={14} className="text-negative" />
              <div className="flex flex-col">
                <span className={`text-xs ${theme === 'light' ? 'text-surface/65' : 'text-muted dark:text-white/65'}`}>Pressure</span>
                <span className="text-xs font-mono text-negative font-bold">{Math.round(globalMetrics.cumulativePressure * 100)}%</span>
              </div>
            </div>
            <div className="flex items-center gap-2 group cursor-help" title="Data Confidence Index">
              <Shield size={14} className="text-data" />
              <div className="flex flex-col">
                <span className={`text-xs ${theme === 'light' ? 'text-surface/65' : 'text-muted dark:text-white/65'}`}>Confidence</span>
                <span className="text-xs font-mono text-data font-bold">{Math.round(globalMetrics.dataConfidenceIndex * 100)}%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {/* Subtle Offline Connectivity Indicator */}
            <AnimatePresence>
              {!isOnline && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-negative/10 border border-negative/30 text-negative text-xs leading-none h-10 select-none cursor-help shrink-0"
                  title="Offline Mode: Content served from Service Worker Cache"
                >
                  <WifiOff size={11} className="animate-pulse" />
                  <span className="hidden sm:inline">Offline</span>
                </motion.div>
              )}
            </AnimatePresence>

            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-3 h-10 rounded-full bg-accent text-surface text-xs font-bold shadow-sm hover:scale-105 transition-transform shrink-0"
                title="Admin backend"
              >
                <Shield size={13} />
                <span>Admin</span>
              </Link>
            )}

            {/* PWA Install Button */}
            <InstallAppButton />

            <div className="relative hidden md:block">
              <button 
                onClick={() => setIsTranslateOpen(!isTranslateOpen)}
                className="p-2.5 bg-surface/80 backdrop-blur-md border border-line rounded-full hover:bg-fg/10 transition-all text-accent shadow-sm"
                title="Translate Page"
              >
                <Languages size={18} />
              </button>
              <AnimatePresence>
                {isTranslateOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-4 w-48 bg-surface scholarly-border rounded-2xl shadow-2xl p-4 z-dropdown grid grid-cols-1 gap-1"
                  >
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setIsTranslateOpen(false);
                          const select = document.querySelector('.goog-te-combo') as HTMLSelectElement;
                          if (select) {
                            select.value = lang.code;
                            select.dispatchEvent(new Event('change'));
                          }
                        }}
                        className="text-left px-4 py-2 text-xs text-muted hover:text-accent hover:bg-fg/5 rounded-lg transition-all"
                      >
                        {lang.name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button 
              onClick={toggleTheme}
              className="hidden md:flex p-2.5 bg-surface/80 backdrop-blur-md border border-line rounded-full hover:bg-fg/10 transition-all text-accent dark:text-data shadow-sm"
              title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {profile && (
              <Link to="/profile" className="ml-2">
                <Avatar 
                  src={profile.photoURL} 
                  name={profile.displayName} 
                  size="sm" 
                  className="border-line"
                />
              </Link>
            )}
          </div>
          <button 
            onClick={onOpenSidebar}
            className="p-2.5 bg-accent text-surface rounded-full hover:scale-110 transition-transform shadow-lg"
          >
            <Menu size={20} />
          </button>
        </div>
      </nav>
    </>
  );
};
