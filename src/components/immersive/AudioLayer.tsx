/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AudioLayerProps {
  reefHealthIndex: number;
  systemicStress: number; // 0 to 1
}

export const AudioLayer: React.FC<AudioLayerProps> = ({ 
  reefHealthIndex,
  systemicStress 
}) => {
  const [isMuted, setIsMuted] = useState(true);
  const audioContextRef = useRef<AudioContext | null>(null);
  const ambientOscRef = useRef<OscillatorNode | null>(null);
  const pulseOscRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const pulseGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    // Lazy initialize AudioContext on first non-mute
    if (!isMuted && !audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Ambient Low-frequency rumble
      const ambientOsc = audioContextRef.current.createOscillator();
      const ambientGain = audioContextRef.current.createGain();
      ambientOsc.type = 'sine';
      ambientOsc.frequency.setValueAtTime(40, audioContextRef.current.currentTime);
      ambientGain.gain.setValueAtTime(0.05, audioContextRef.current.currentTime);
      ambientOsc.connect(ambientGain);
      ambientGain.connect(audioContextRef.current.destination);
      ambientOsc.start();
      ambientOscRef.current = ambientOsc;
      gainNodeRef.current = ambientGain;

      // Systemic Stress Pulse
      const pulseOsc = audioContextRef.current.createOscillator();
      const pulseGain = audioContextRef.current.createGain();
      pulseOsc.type = 'triangle';
      pulseOsc.frequency.setValueAtTime(80, audioContextRef.current.currentTime);
      pulseGain.gain.setValueAtTime(0, audioContextRef.current.currentTime);
      pulseOsc.connect(pulseGain);
      pulseGain.connect(audioContextRef.current.destination);
      pulseOsc.start();
      pulseOscRef.current = pulseOsc;
      pulseGainRef.current = pulseGain;
    }

    if (audioContextRef.current) {
      if (isMuted) {
        audioContextRef.current.suspend();
      } else {
        audioContextRef.current.resume();
      }
    }
  }, [isMuted]);

  // Sync pitch with systemic stress
  useEffect(() => {
    if (audioContextRef.current && pulseOscRef.current && pulseGainRef.current) {
      const ctx = audioContextRef.current;
      const now = ctx.currentTime;
      
      // Pitch increases with stress: 80Hz (calm) to 220Hz (distressed)
      const baseFreq = 80;
      const maxFreq = 220;
      const targetFreq = baseFreq + (systemicStress * (maxFreq - baseFreq));
      pulseOscRef.current.frequency.exponentialRampToValueAtTime(targetFreq, now + 0.5);

      // Pulse volume increases with stress
      pulseGainRef.current.gain.linearRampToValueAtTime(systemicStress * 0.03, now + 0.5);
    }
  }, [systemicStress]);

  return (
    <div className="fixed dock-bottom right-4 md:right-8 z-50">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsMuted(!isMuted)}
        aria-label={isMuted ? "Unmute ambient sound" : "Mute ambient sound"}
        className="p-3 bg-black/40 backdrop-blur-md rounded-full border border-line text-surface shadow-xl flex items-center justify-center"
      >
        <AnimatePresence mode="wait">
          {isMuted ? (
            <motion.div key="muted" initial={{ opacity: 0, rotate: -45 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 45 }}>
              <VolumeX className="w-5 h-5" />
            </motion.div>
          ) : (
            <motion.div key="unmuted" initial={{ opacity: 0, rotate: -45 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 45 }}>
              <Volume2 className="w-5 h-5" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};
