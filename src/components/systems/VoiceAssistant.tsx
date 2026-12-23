/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';
import { motion } from 'framer-motion';

interface VoiceAssistantProps {
  text: string;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ text }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speech, setSpeech] = useState<SpeechSynthesisUtterance | null>(null);

  const toggleSpeech = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setIsPlaying(false);
      utterance.rate = 0.9;
      utterance.pitch = 1.1; // Scholarly, slightly higher pitch
      
      // Try to find a nice voice
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Premium'));
      if (preferredVoice) utterance.voice = preferredVoice;

      window.speechSynthesis.speak(utterance);
      setSpeech(utterance);
      setIsPlaying(true);
    }
  };

  return (
    <button 
      onClick={toggleSpeech}
      className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all group relative overflow-hidden ${
        isPlaying ? 'bg-accent/20' : 'bg-accent'
      }`}
      title="Read Aloud"
    >
      {/* Progress Indicator (Simplified for now) */}
      {isPlaying && (
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 10, ease: "linear" }} // Mock duration
          className="absolute bottom-0 left-0 h-[2px] bg-surface"
        />
      )}

      {isPlaying ? (
        <VolumeX size={14} className="text-fg" />
      ) : (
        <Volume2 size={14} className="text-white group-hover:scale-110 transition-transform" />
      )}
      <span className={`text-xs font-bold ${
        isPlaying ? 'text-fg' : 'text-white'
      }`}>
        {isPlaying ? 'Stop Reading' : 'Listen to Narrative'}
      </span>
    </button>
  );
};
