/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'framer-motion';

export const WaterEffects: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
      {/* Caustics Layer */}
      <motion.div 
        className="absolute inset-0 opacity-20 mix-blend-overlay"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%'],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          backgroundImage: `url('https://www.transparenttextures.com/patterns/water.png')`,
          backgroundSize: '400px 400px',
        }}
      />

      {/* Ripple Overlay */}
      <svg className="absolute inset-0 w-full h-full opacity-30">
        <filter id="water-ripple">
          <feTurbulence type="fractalNoise" baseFrequency="0.01" numOctaves="3" result="noise">
            <animate attributeName="baseFrequency" values="0.01;0.015;0.01" dur="10s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="20" />
        </filter>
        <rect width="100%" height="100%" filter="url(#water-ripple)" fill="transparent" />
      </svg>

      {/* Light Rays */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-data/5 to-transparent opacity-20" />
    </div>
  );
};
