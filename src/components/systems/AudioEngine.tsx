/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

interface AudioEngineProps {
  scrollProgress: number;
  timeState?: number;
}

export const AudioEngine = ({ scrollProgress, timeState = 0.5 }: AudioEngineProps) => {
  const coastalRef = useRef<HTMLAudioElement | null>(null);
  const oceanRef = useRef<HTMLAudioElement | null>(null);
  const reefRef = useRef<HTMLAudioElement | null>(null);
  const pastRef = useRef<HTMLAudioElement | null>(null);
  const futureRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const coastal = coastalRef.current;
    const ocean = oceanRef.current;
    const reef = reefRef.current;
    const past = pastRef.current;
    const future = futureRef.current;

    if (!coastal || !ocean || !reef || !past || !future) return;

    // Start playback on first interaction (handled by browser policy)
    const playAll = () => {
      coastal.play().catch(() => {});
      ocean.play().catch(() => {});
      reef.play().catch(() => {});
      past.play().catch(() => {});
      future.play().catch(() => {});
      window.removeEventListener('click', playAll);
    };
    window.addEventListener('click', playAll);

    // Dynamic Mix Logic based on scroll
    const scrollCoastalVol = Math.max(0, Math.min(1, 1 - (scrollProgress / 0.4)));
    let scrollOceanVol = 0;
    if (scrollProgress < 0.5) {
      scrollOceanVol = Math.max(0, Math.min(1, scrollProgress / 0.5));
    } else {
      scrollOceanVol = Math.max(0, Math.min(1, 1 - ((scrollProgress - 0.5) / 0.5)));
    }
    const scrollReefVol = Math.max(0, Math.min(1, (scrollProgress - 0.6) / 0.4));

    // Time-based Mix Logic
    // Past: 1.0 at 0, 0.0 at 0.5
    const pastVol = Math.max(0, Math.min(1, 1 - (timeState / 0.5)));
    
    // Present: 0.0 at 0, 1.0 at 0.5, 0.0 at 1.0
    let presentVol = 0;
    if (timeState < 0.5) {
      presentVol = Math.max(0, Math.min(1, timeState / 0.5));
    } else {
      presentVol = Math.max(0, Math.min(1, 1 - ((timeState - 0.5) / 0.5)));
    }
    
    // Future: 0.0 at 0.5, 1.0 at 1.0
    const futureVol = Math.max(0, Math.min(1, (timeState - 0.5) / 0.5));

    // Combine scroll and time logic
    // Present layers are affected by both scroll position and the "present" time window
    coastal.volume = scrollCoastalVol * presentVol;
    ocean.volume = scrollOceanVol * presentVol;
    reef.volume = scrollReefVol * presentVol;
    
    // Past and Future layers are primarily time-based
    past.volume = pastVol;
    future.volume = futureVol;

  }, [scrollProgress, timeState]);

  // Handle One-Shot Sounds
  useEffect(() => {
    const handleReefSound = (e: any) => {
      const soundId = e.detail;
      const sounds: Record<string, string> = {
        'zoom-in': 'https://assets.mixkit.co/sfx/preview/mixkit-sci-fi-transition-1466.mp3',
        'zoom-out': 'https://assets.mixkit.co/sfx/preview/mixkit-sci-fi-click-900.mp3',
        'policy-toggle': 'https://assets.mixkit.co/sfx/preview/mixkit-mouse-click-close-1113.mp3',
        'success': 'https://assets.mixkit.co/sfx/preview/mixkit-completion-of-a-level-2063.mp3'
      };

      if (sounds[soundId]) {
        const audio = new Audio(sounds[soundId]);
        audio.volume = 0.4;
        audio.play().catch(() => {});
      }
    };

    window.addEventListener('ReefSound', handleReefSound);
    return () => window.removeEventListener('ReefSound', handleReefSound);
  }, []);

  return (
    <div className="hidden">
      <audio ref={coastalRef} loop src="https://assets.mixkit.co/sfx/preview/mixkit-beach-waves-gentle-loop-1196.mp3" />
      <audio ref={oceanRef} loop src="https://assets.mixkit.co/sfx/preview/mixkit-underwater-bubbles-loop-2980.mp3" />
      <audio ref={reefRef} loop src="https://assets.mixkit.co/sfx/preview/mixkit-deep-underwater-ambience-loop-2981.mp3" />
      <audio ref={pastRef} loop src="https://assets.mixkit.co/sfx/preview/mixkit-underwater-whale-call-loop-2982.mp3" />
      <audio ref={futureRef} loop src="https://assets.mixkit.co/sfx/preview/mixkit-digital-glitch-ambience-loop-2983.mp3" />
    </div>
  );
};
