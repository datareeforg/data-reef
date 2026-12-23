/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Compass, BookOpen, Menu, X, Droplets, Users, Globe, ExternalLink } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const MobileNav: React.FC = () => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const primaryItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Monitorium', path: '/tools/monitorium', icon: Compass },
    { label: 'Evidence', path: '/library', icon: BookOpen },
  ];

  const moreItems = [
    { label: 'Ocean Pulse', path: '/pulse', icon: Droplets },
    { label: 'Monitors', path: '/monitors', icon: Users },
    { label: 'The Reef', path: '/reef', icon: Globe },
    { label: 'Surface Tool', path: '/surface-tool', icon: ExternalLink },
  ];

  const handleNav = (path: string) => {
    navigate(path);
    setIsMoreOpen(false);
  };

  return (
    <>
      <nav aria-label="Mobile Navigation" className="fixed bottom-0 left-0 w-full z-[300] md:hidden bg-surface/95 dark:bg-surface/95 backdrop-blur-xl border-t border-line shadow-[0_-10px_30px_rgba(0,0,0,0.15)] px-4 py-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)]">
        <div className="flex items-center justify-around">
          {primaryItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-3 py-1 rounded-2xl transition-all ${
                  isActive ? 'text-accent dark:text-data font-bold' : 'text-muted'
                }`}
              >
                <item.icon size={20} />
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            );
          })}

          <button
            onClick={() => setIsMoreOpen(true)}
            className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-3 py-1 rounded-2xl text-muted hover:text-accent"
            aria-label="Open More Navigation"
          >
            <Menu size={20} />
            <span className="text-xs mt-1">More</span>
          </button>
        </div>
      </nav>

      {/* More Drawer */}
      <AnimatePresence>
        {isMoreOpen && (
          <div className="fixed inset-0 z-[400] md:hidden flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMoreOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "100%" }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative bg-surface dark:bg-surface rounded-t-[2.5rem] p-6 border-t border-line shadow-2xl space-y-6 max-h-[75vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center border-b border-line pb-4">
                <h3 className="font-sans text-xl text-fg font-semibold">Specialist Tools & Pages</h3>
                <button
                  onClick={() => setIsMoreOpen(false)}
                  className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-fg/5 dark:bg-fg/5 text-accent dark:text-surface"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-6">
                {moreItems.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => handleNav(item.path)}
                    className="flex items-center gap-3 p-4 rounded-2xl bg-fg/40 dark:bg-surface/40 border border-line dark:border-line text-accent dark:text-fg hover:border-accent min-h-[48px] text-left transition-all"
                  >
                    <item.icon size={18} className="text-data shrink-0" />
                    <span className="text-xs">{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
