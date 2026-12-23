/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePresence } from '../../hooks/usePresence.ts';
import { MousePointer2 } from 'lucide-react';

export const PresenceOverlay: React.FC = () => {
  const { users } = usePresence();

  return (
    <div className="fixed inset-0 pointer-events-none z-[300] overflow-hidden">
      <AnimatePresence>
        {users.map((u) => (
          <motion.div
            key={u.uid}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1,
              x: u.cursorX * window.innerWidth,
              y: u.cursorY * window.innerHeight,
            }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200, mass: 0.5 }}
            className="absolute flex flex-col items-start gap-1"
          >
            <div className="relative">
              <MousePointer2 
                size={20} 
                className="text-fg drop-shadow-md fill-current" 
                style={{ color: `hsl(${parseInt(u.uid.slice(0, 8), 16) % 360}, 70%, 60%)` }} 
              />
              <div 
                className="absolute left-full ml-1 top-0 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm border border-line whitespace-nowrap"
              >
                <span className="text-xs text-fg/90 font-bold">{u.displayName}</span>
              </div>
            </div>
            {u.focusMetricId && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-fg/10 backdrop-blur-md px-2 py-1 rounded border border-line"
              >
                <span className="text-xs text-data">Viewing: {u.focusMetricId}</span>
              </motion.div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
