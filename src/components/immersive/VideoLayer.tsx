/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { motion, AnimatePresence } from 'framer-motion';

interface VideoLayerProps {
  reefHealthIndex: number; // 0 (dead) to 1 (pristine)
  hlsSource?: string;
  fallbackSource?: string;
  posterUrl?: string;
}

export const VideoLayer: React.FC<VideoLayerProps> = ({
  reefHealthIndex,
  hlsSource = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', // Example HLS
  fallbackSource = 'https://vjs.zencdn.net/v/oceans.mp4',
  posterUrl = 'https://picsum.photos/seed/reef/1920/1080?blur=4'
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;

    if (Hls.isSupported() && hlsSource) {
      hls = new Hls({
        capLevelToPlayerSize: true,
        autoStartLoad: true,
      });
      hls.loadSource(hlsSource);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => setError(true));
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          setError(true);
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native HLS support (Safari)
      video.src = hlsSource;
      video.addEventListener('loadedmetadata', () => {
        video.play().catch(() => setError(true));
      });
    } else {
      // Fallback
      video.src = fallbackSource;
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [hlsSource, fallbackSource]);

  // Sync playback rate and visual tone with reef health
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Slower, lethargic playback when health is low
    // Health 1.0 -> 1.0x speed, Health 0.0 -> 0.5x speed
    video.playbackRate = 0.5 + (reefHealthIndex * 0.5);

  }, [reefHealthIndex]);

  // Dynamic filter based on health
  // Health 1.0 -> Vibrant, Health 0.0 -> Gray/Bleached
  const saturation = 0.2 + (reefHealthIndex * 1.5); // 0.2 to 1.7
  const brightness = 0.8 + (reefHealthIndex * 0.4); // 0.8 to 1.2
  const contrast = 0.9 + (reefHealthIndex * 0.3);  // 0.9 to 1.2
  const sepia = (1 - reefHealthIndex) * 0.5;       // Sepia increases as health drops

  return (
    <div className="fixed inset-0 z-[-2] overflow-hidden bg-black">
      <AnimatePresence>
        {!isLoaded && !error && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 bg-surface flex items-center justify-center"
          >
            <div className="w-12 h-12 border-4 border-data border-t-transparent rounded-full animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.video
        ref={videoRef}
        poster={posterUrl}
        autoPlay
        muted
        loop
        playsInline
        crossOrigin="anonymous"
        onLoadedData={() => setIsLoaded(true)}
        onError={() => setError(true)}
        initial={{ opacity: 0 }}
        animate={{ 
          opacity: 1,
          filter: `saturate(${saturation}) brightness(${brightness}) contrast(${contrast}) sepia(${sepia})`
        }}
        transition={{ duration: 1.5 }}
        className="w-full h-full object-cover pointer-events-none"
        style={{ willChange: 'filter' }}
      />

      {/* Underwater Gradient Overlay for Depth */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-40 bg-gradient-to-b from-transparent via-transparent to-data/40" 
        style={{ mixBlendMode: 'overlay' }}
      />
    </div>
  );
};
