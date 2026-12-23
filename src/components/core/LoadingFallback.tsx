/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export const LoadingFallback: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Smooth progress animation for subsequent page transitions
    const startTime = Date.now();
    const duration = 1500; // 1.5s smooth simulate for chunk fetches
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(Math.floor((elapsed / duration) * 100), 100);
      setProgress(pct);
      if (elapsed >= duration) {
        clearInterval(interval);
      }
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-surface/85 backdrop-blur-md z-[999]">
      <div className="flex flex-col items-center gap-4 max-w-xs text-center">
        <div className="relative flex items-center justify-center h-16 w-16">
          <Loader2 className="w-12 h-12 animate-spin text-accent opacity-20" id="fallback-loader-spinner" />
          <div className="absolute font-mono text-xs text-accent font-bold" id="fallback-loader-percent">
            {progress}%
          </div>
        </div>
        
        <div className="w-48 h-[4px] bg-fg/10 rounded-full overflow-hidden relative" id="fallback-loader-track">
          <motion.div 
            id="fallback-loader-bar"
            className="absolute left-0 top-0 h-full bg-accent rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'easeOut', duration: 0.1 }}
          />
        </div>

        <span className="text-xs text-muted" id="fallback-loader-status">
          Syncing Telemetry...
        </span>
      </div>
    </div>
  );
};
