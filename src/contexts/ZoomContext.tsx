import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ZoomDetail {
  id: string;
  title: string;
  content: React.ReactNode;
  element: HTMLElement | null;
  coord?: { x: number; y: number };
}

interface ZoomContextType {
  zoomedDetail: ZoomDetail | null;
  zoomIn: (detail: ZoomDetail) => void;
  zoomOut: () => void;
}

const ZoomContext = createContext<ZoomContextType | undefined>(undefined);

export const ZoomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [zoomedDetail, setZoomedDetail] = useState<ZoomDetail | null>(null);

  const zoomIn = useCallback((detail: ZoomDetail) => {
    setZoomedDetail(detail);
    window.dispatchEvent(new CustomEvent('ReefSound', { detail: 'zoom-in' }));
  }, []);

  const zoomOut = useCallback(() => {
    setZoomedDetail(null);
    window.dispatchEvent(new CustomEvent('ReefSound', { detail: 'zoom-out' }));
  }, []);

  return (
    <ZoomContext.Provider value={{ zoomedDetail, zoomIn, zoomOut }}>
      {children}
    </ZoomContext.Provider>
  );
};

export const ZoomSurface: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { zoomedDetail, zoomOut } = useZoom();
  const zoomContainerRef = useRef<HTMLDivElement>(null);

  return (
    <div 
      ref={zoomContainerRef}
      className="relative min-h-screen overflow-hidden"
    >
      <motion.div
        animate={zoomedDetail ? {
          scale: 2.5,
          x: zoomedDetail.coord ? -zoomedDetail.coord.x * 1.5 : 0,
          y: zoomedDetail.coord ? -zoomedDetail.coord.y * 1.5 : 0,
          filter: 'blur(2px)'
        } : {
          scale: 1,
          x: 0,
          y: 0,
          filter: 'blur(0px)'
        }}
        transition={{ type: 'spring', stiffness: 50, damping: 20 }}
        className="relative z-0"
      >
        {children}
      </motion.div>

      <AnimatePresence>
        {zoomedDetail && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed right-0 top-0 bottom-0 w-96 bg-surface/95 backdrop-blur-2xl z-[1000] scholarly-border border-l border-line shadow-2xl p-5 md:p-8 flex flex-col gap-8"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted">Detailed Analysis</span>
              <button 
                onClick={zoomOut}
                className="p-2 hover:bg-fg/5 rounded-full text-muted transition-colors"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            <div className="space-y-4">
              <h3 className="text-4xl font-serif text-fg leading-tight">{zoomedDetail.title}</h3>
              <div className="w-12 h-px bg-accent/20" />
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 text-muted font-sans text-lg leading-relaxed font-semibold">
              {zoomedDetail.content}
            </div>

            <div className="pt-8 border-t border-line">
              <button 
                onClick={zoomOut}
                className="w-full py-4 bg-accent text-surface rounded-2xl text-xs hover:bg-accent/90 transition-all font-bold"
              >
                Return to Overview
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {zoomedDetail && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={zoomOut}
          className="fixed inset-0 bg-fg/20 backdrop-blur-sm z-[999] cursor-zoom-out"
        />
      )}
    </div>
  );
};

export const useZoom = () => {
  const context = useContext(ZoomContext);
  if (context === undefined) {
    throw new Error('useZoom must be used within a ZoomProvider');
  }
  return context;
};
