/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import { useSafeScroll } from '../../utils/useSafeScroll.ts';

interface Annotation {
  id: string;
  x: number; // 0-100
  y: number; // 0-100
  label: string;
  description?: string;
  layer: 'bg' | 'mg' | 'fg';
}

interface ParallaxEnvironmentProps {
  layers: {
    bg: string;
    mg: string;
    fg: string;
  };
  annotations?: Annotation[];
  title: string;
}

export const EnvironmentalParallax: React.FC<ParallaxEnvironmentProps> = ({ 
  layers, 
  annotations = [], 
  title 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useSafeScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  // Parallax offsets
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const mgY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const fgY = useTransform(scrollYProgress, [0, 1], ["-20%", "0%"]);

  return (
    <div 
      ref={containerRef}
      className="relative h-[80vh] w-full overflow-hidden rounded-3xl bg-fg/20 scholarly-border my-24 group"
    >
      {/* Background Layer */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 z-0">
        <img src={layers.bg} className="w-full h-full object-cover opacity-60 grayscale-[30%]" alt="Background" />
        <div className="absolute inset-0 bg-fg/20 mix-blend-overlay" />
      </motion.div>

      {/* Midground Layer */}
      <motion.div style={{ y: mgY }} className="absolute inset-0 z-10">
        <img src={layers.mg} className="w-full h-full object-cover" alt="Midground" />
      </motion.div>

      {/* Foreground Layer */}
      <motion.div style={{ y: fgY }} className="absolute inset-0 z-20">
        <img src={layers.fg} className="w-full h-full object-cover" alt="Foreground" />
      </motion.div>

      {/* Annotations */}
      <div className="absolute inset-0 z-30 pointer-events-none">
        {annotations.map((ann) => (
          <AnnotationMarker key={ann.id} ann={ann} scrollYProgress={scrollYProgress} />
        ))}
      </div>

      {/* Title Tag */}
      <div className="absolute top-12 left-12 z-40 bg-surface/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-line">
        <span className="text-xs text-muted block mb-1">Illustration Audit</span>
        <h4 className="text-xl font-sans text-fg font-semibold">{title}</h4>
      </div>

      {/* Aesthetic Grain Layer */}
    </div>
  );
};

const AnnotationMarker: React.FC<{ ann: Annotation, scrollYProgress: any }> = ({ ann, scrollYProgress }) => {
  // Tie the marker to the layer's parallax move
  const layerY = useTransform(
    scrollYProgress, 
    [0, 1], 
    ann.layer === 'bg' ? ["0%", "20%"] : ann.layer === 'mg' ? ["-10%", "10%"] : ["-20%", "0%"]
  );

  return (
    <motion.div
      style={{ 
        left: `${ann.x}%`, 
        top: `${ann.y}%`,
        y: layerY
      }}
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      className="absolute pointer-events-auto"
    >
      <div className="relative group/marker">
        {/* The Point */}
        <div className="w-2 h-2 bg-accent rounded-full" />
        
        {/* The Monospace Label */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap bg-surface/90 backdrop-blur-md px-3 py-1 rounded-md border border-line opacity-0 group-hover/marker:opacity-100 transition-opacity duration-300">
          <span className="text-xs text-accent font-bold">
            [{ann.id}] {ann.label}
          </span>
          {ann.description && (
            <p className="font-sans text-xs text-muted lowercase tracking-tight mt-0.5 leading-none">
              {ann.description}
            </p>
          )}
        </div>

        {/* Lead Line */}
        <div className="absolute left-2 top-1/2 w-2 h-px bg-accent/30" />
      </div>
    </motion.div>
  );
};
