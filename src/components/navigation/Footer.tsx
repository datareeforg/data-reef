import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Info, Map } from 'lucide-react';

import { LegibilityLayer, ProtectedText } from '../core/LegibilitySystem.tsx';

export const Footer: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.footer 
      initial={{ y: 'calc(100% - 4px)' }}
      animate={{ y: isHovered ? 0 : 'calc(100% - 4px)' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="fixed bottom-0 left-0 w-full z-[150] transition-all duration-500 ease-in-out"
    >
      <div className="relative h-16 md:h-20 overflow-hidden scholarly-border border-t bg-surface/90 dark:bg-surface/90 backdrop-blur-xl">
        {/* Video Background */}
        <video 
          autoPlay 
          muted 
          loop 
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0 opacity-10 grayscale"
        >
          <source src="https://cdn.pixabay.com/video/2021/04/12/70796-537482531_large.mp4" type="video/mp4" />
        </video>

        <div className="max-w-7xl mx-auto px-8 h-full flex items-center justify-between relative z-10">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-data" />
              <ProtectedText variant="body" className="text-xs font-bold text-fg">
                Data Reef Observatory
              </ProtectedText>
            </div>
            
            <div className="hidden lg:flex items-center gap-6">
              <Link to="/monitors" className="text-xs text-muted hover:text-data transition-colors font-bold">Monitors</Link>
              <Link to="/terms" className="text-xs text-muted hover:text-data transition-colors font-bold">Terms</Link>
              <Link to="/privacy" className="text-xs text-muted hover:text-data transition-colors font-bold">Privacy</Link>
              <Link to="/sitemap" className="text-xs text-muted hover:text-data transition-colors font-bold">Sitemap</Link>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <ProtectedText variant="body" className="text-xs text-muted">
              © 2026 Data Reef
            </ProtectedText>
            <div className="w-px h-4 bg-fg/10" />
            <ProtectedText variant="body" className="text-xs text-data">
              v1.4.0-delta
            </ProtectedText>
          </div>
        </div>
      </div>
      
      {/* Hover Trigger Bar */}
      {!isHovered && (
        <div className="absolute top-0 left-0 w-full h-1 bg-data/30" />
      )}
    </motion.footer>
  );
};
