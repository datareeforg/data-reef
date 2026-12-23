/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Maximize2, Minimize2, RefreshCw, ExternalLink, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Surface } from '../tools/surface/Surface.tsx';

export const SurfaceToolPage: React.FC = () => {
  const navigate = useNavigate();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const handleReload = () => {
    setIframeKey(prev => prev + 1);
  };

  return (
    <div className={`fixed inset-0 z-[500] bg-surface flex flex-col transition-all duration-500 ${isFullscreen ? 'p-0' : 'p-0 md:p-2 lg:p-4'}`}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.98, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={`flex-1 bg-white shadow-2xl overflow-hidden border border-line flex flex-col relative ${isFullscreen ? 'rounded-0' : 'rounded-xl md:rounded-[2rem]'}`}
      >
        {/* Header */}
        <div className="px-3 md:px-4 py-1.5 border-b border-line flex justify-between items-center bg-fg backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-accent rounded-lg flex items-center justify-center shadow-lg ">
              <span className="text-white font-sans text-xs font-semibold">S</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-sans text-fg leading-none font-semibold">The Surface</h1>
              <p className="text-xs text-muted mt-0.5">Legacy Instrument / v1.0.0</p>
            </div>
          </div>

          <div className="flex items-center gap-1 md:gap-2">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-fg/5 rounded-full border border-line">
              <div className="w-1 h-1 rounded-full bg-positive" />
              <span className="text-xs text-muted">System Online</span>
            </div>
            
            <div className="w-px h-6 bg-fg/10 mx-1 hidden sm:block" />

            <button 
              onClick={handleReload}
              className="p-2 hover:bg-fg/5 rounded-lg text-muted hover:text-accent transition-all active:scale-95"
              title="Reload Tool"
            >
              <RefreshCw size={16} />
            </button>
            <button 
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 hover:bg-fg/5 rounded-lg text-muted hover:text-accent transition-all active:scale-95"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <a 
              href="tools/surface/index.html" 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 hover:bg-fg/5 rounded-lg text-muted hover:text-accent transition-all active:scale-95"
              title="Open in New Tab"
            >
              <ExternalLink size={16} />
            </a>
            <button 
              onClick={() => navigate('/tools')}
              className="p-2 bg-fg/5 hover:bg-fg/10 rounded-lg text-muted hover:text-accent transition-all active:scale-95 ml-1"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Native Component Container */}
        <div className="flex-1 relative bg-raised overflow-hidden">
          <Surface />
        </div>

        {/* Footer Status */}
        {!isFullscreen && (
          <div className="px-6 py-1.5 bg-fg border-t border-line flex justify-between items-center">
            <div className="flex items-center gap-6">
              <span className="text-xs text-muted">Data Reef / Surface Protocol / Internal Access</span>
              <div className="flex items-center gap-3 border-l border-line pl-6">
                <button 
                  onClick={() => {
                    const url = window.location.href;
                    const text = "Exploring environmental stewardship with Data Reef's Surface tool.";
                    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
                  }}
                  className="text-muted hover:text-accent/60 transition-colors"
                  title="Share on X"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </button>
                <button 
                  onClick={() => {
                    const url = window.location.href;
                    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                  }}
                  className="text-muted hover:text-accent/60 transition-colors"
                  title="Share on LinkedIn"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-1.852-2.13 0-2.456 1.664-2.456 2.938v4.483h-3.556V9h3.413v1.561h.048c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </button>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                  }}
                  className="text-muted hover:text-accent/60 transition-colors"
                  title="Copy Link"
                >
                  <ExternalLink size={10} />
                </button>
              </div>
            </div>
            <span className="text-xs text-muted">Secure Instance: {Math.random().toString(36).substring(7).toUpperCase()}</span>
          </div>
        )}
      </motion.div>
    </div>
  );
};
