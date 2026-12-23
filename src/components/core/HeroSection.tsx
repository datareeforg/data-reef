/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import { useSafeScroll } from '../../utils/useSafeScroll.ts';
import { LegibilityLayer, ProtectedText } from './LegibilitySystem.tsx';

interface HeroSectionProps {
  bgImage?: string;
  title?: string;
  debug?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ bgImage, title = "Data Reef", debug = false }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useSafeScroll({
    target: ref,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  const defaultBg = 'https://picsum.photos/seed/data-reef-hero/1920/1080';

  return (
    <section 
      ref={ref}
      className="relative h-screen w-full overflow-hidden flex items-center justify-center"
    >
      {/* Parallax Background */}
      <motion.div 
        style={{ y, scale, opacity }}
        className="absolute inset-0 z-0"
      >
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url('${bgImage || defaultBg}')`,
          }}
        />
      </motion.div>

      {/* Content */}
      <LegibilityLayer theme="dark" intensity="low" debug={debug} textColor="text-white">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="relative z-20 text-center space-y-5 md:space-y-6 px-8 h-full flex flex-col items-center justify-center"
        >
          <div className="space-y-4">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "100px" }}
              transition={{ duration: 1, delay: 1 }}
              className="h-px bg-accent dark:bg-data mx-auto mb-6"
            />
            
            <motion.div
              whileHover={{ 
                scale: 1.03,
                rotateX: 5,
                rotateY: -5,
                filter: "drop-shadow(0 0 30px rgba(255,255,255,0.7))",
                transition: { duration: 0.4, ease: "easeOut" }
              }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              style={{ perspective: 1000 }}
            >
              {title === "Data Reef" ? (
                <img 
                  src="images/logos/3Dlogo3.png" 
                  alt="Data Reef" 
                  className="h-24 md:h-40 w-auto mx-auto relative z-30 object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <ProtectedText variant="title">
                  {title}
                </ProtectedText>
              )}
            </motion.div>

            <motion.div
              whileHover={{ 
                scale: 1.02,
                rotateX: 2,
                rotateY: -2,
                filter: "drop-shadow(0 0 15px rgba(255,255,255,0.3))",
                transition: { duration: 0.4, ease: "easeOut" }
              }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              style={{ perspective: 1000 }}
            >
              <ProtectedText variant="subtitle" className="max-w-2xl mx-auto">
                Nothing Beyond Measure
              </ProtectedText>
            </motion.div>
          </div>

          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="pt-8 hidden md:block"
          >
            <div className="w-px h-14 bg-gradient-to-b from-accent dark:from-data to-transparent mx-auto" />
            <span className="block mt-4 text-xs text-muted dark:text-data/40">
              Scroll to Descend
            </span>
          </motion.div>
        </motion.div>
      </LegibilityLayer>

      {/* Decorative Frame */}
      <div className="absolute inset-4 md:inset-12 border border-line dark:border-data/10 pointer-events-none z-20" />
    </section>
  );
};
