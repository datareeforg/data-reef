/**
 * Microscope magnification: dives into the section illustration at the click
 * point, then focuses a lens on a high-resolution annotated specimen.
 */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X, Microscope } from 'lucide-react';
import { Specimen } from '../../data/microscopeSpecimens.ts';

interface MagnifierProps {
  specimen: Specimen;
  origin: { x: number; y: number };
  bgImage?: string;
  onClose: () => void;
}

const EASE_DIVE: [number, number, number, number] = [0.7, 0, 0.3, 1];
const EASE_LENS: [number, number, number, number] = [0.22, 1, 0.36, 1];

function useViewport() {
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return vp;
}

export const Magnifier: React.FC<MagnifierProps> = ({ specimen, origin, bgImage, onClose }) => {
  const { w, h } = useViewport();
  const [active, setActive] = useState<number | null>(null);

  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current(); };
    window.addEventListener('keydown', onKey);
    window.dispatchEvent(new CustomEvent('ReefSound', { detail: 'zoom-in' }));
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      window.dispatchEvent(new CustomEvent('ReefSound', { detail: 'zoom-out' }));
    };
  }, []);

  // Layout: lens beside the notes card on wide screens, stacked on narrow ones
  const wide = w >= 900;
  const size = wide ? Math.min(h * 0.74, w * 0.46) : Math.min(w * 0.88, h * 0.5);
  const cx = wide ? w * 0.42 : w / 2;
  const cy = wide ? h / 2 : 72 + size / 2;
  const lensLeft = cx - size / 2;
  const lensTop = cy - size / 2;

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[950] overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.35 } }}
      onClick={e => e.stopPropagation() /* React events bubble through the portal to the section */}
      role="dialog"
      aria-modal="true"
      aria-label={`Microscope view: ${specimen.title}`}
    >
      {/* 1. Dive into the illustration at the click point */}
      {bgImage && (
        <motion.div
          className="absolute inset-0 grayscale sepia-[0.2]"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: '120% 120%',
            backgroundPosition: 'center',
            transformOrigin: `${origin.x}px ${origin.y}px`,
          }}
          initial={{ scale: 1, opacity: 0.55, filter: 'blur(0px)' }}
          animate={{ scale: 5, opacity: 0.3, filter: 'blur(10px)' }}
          exit={{ scale: 1, opacity: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.1, ease: EASE_DIVE }}
        />
      )}

      {/* Backdrop: click to close */}
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(4,16,28,0.55),rgba(2,8,14,0.92))] cursor-zoom-out"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8 }}
        onClick={onClose}
      />

      {/* 2. The lens flies out of the click point and comes into focus */}
      <motion.div
        className="absolute rounded-full"
        style={{ left: lensLeft, top: lensTop, width: size, height: size }}
        initial={{ x: origin.x - cx, y: origin.y - cy, scale: 0.03, opacity: 0 }}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        exit={{ x: origin.x - cx, y: origin.y - cy, scale: 0.03, opacity: 0, transition: { duration: 0.6, ease: EASE_DIVE } }}
        transition={{ delay: 0.3, duration: 0.9, ease: EASE_LENS }}
      >
        <div className="absolute -inset-3 rounded-full border-[10px] border-surface" />
        <div className="absolute inset-0 rounded-full overflow-hidden bg-surface">
          <motion.img
            src={specimen.image}
            alt={specimen.title}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ scale: 1.7, filter: 'blur(14px)' }}
            animate={{ scale: 1.06, filter: 'blur(0px)' }}
            transition={{ delay: 0.55, duration: 1.2, ease: EASE_LENS }}
          />
          {/* Reticle */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-25" viewBox="0 0 100 100">
            <line x1="50" y1="6" x2="50" y2="94" stroke="#0b1a26" strokeWidth="0.15" />
            <line x1="6" y1="50" x2="94" y2="50" stroke="#0b1a26" strokeWidth="0.15" />
            <circle cx="50" cy="50" r="30" fill="none" stroke="#0b1a26" strokeWidth="0.15" strokeDasharray="1 1" />
          </svg>
          <div className="absolute inset-0 rounded-full shadow-[inset_0_0_60px_rgba(0,0,0,0.55)] pointer-events-none" />

          {/* 3. Annotation pins */}
          {specimen.annotations.map((a, i) => (
            <motion.button
              key={a.label}
              className="absolute -translate-x-1/2 -translate-y-1/2 group"
              style={{ left: `${a.x}%`, top: `${a.y}%` }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.3 + i * 0.12, type: 'spring', stiffness: 320, damping: 18 }}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              aria-label={a.label}
            >
              <span className={`absolute inset-0 rounded-full bg-accent/50 ${active === i ? '' : ''}`} />
              <span className={`relative flex items-center justify-center w-6 h-6 rounded-full text-xs font-mono font-bold border transition-colors ${active === i ? 'bg-accent text-white border-white' : 'bg-surface/85 text-accent border-accent/70'}`}>
                {i + 1}
              </span>
              <span className={`absolute left-8 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-1 rounded bg-surface/90 text-xs text-white transition-opacity ${active === i ? 'opacity-100' : 'opacity-0'}`}>
                {a.label}
              </span>
            </motion.button>
          ))}
        </div>

        {/* Scale bar */}
        <motion.div
          className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-3 text-xs text-white/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          <span className="w-16 h-px bg-white/60 relative before:absolute before:left-0 before:-top-1 before:h-2 before:w-px before:bg-white/60 after:absolute after:right-0 after:-top-1 after:h-2 after:w-px after:bg-white/60" />
          {specimen.scale} · {specimen.magnification}
        </motion.div>
      </motion.div>

      {/* Notes card */}
      <div
        className={`absolute flex pointer-events-none ${wide ? 'items-center' : 'items-start'}`}
        style={wide
          ? { left: cx + size / 2 + 40, top: 0, bottom: 0, width: Math.min(340, w - (cx + size / 2 + 64)) }
          : { left: 16, right: 16, top: cy + size / 2 + 56, bottom: 16 }}
      >
      <motion.aside
        className="pointer-events-auto w-full max-h-full bg-surface/85 backdrop-blur-xl border border-white/10 rounded-3xl p-6 text-white overflow-y-auto custom-scrollbar"
        style={{ maxHeight: wide ? h * 0.8 : '100%' }}
        initial={{ opacity: 0, x: wide ? 24 : 0, y: wide ? 0 : 24 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.25 } }}
        transition={{ delay: 1.1, duration: 0.6, ease: EASE_LENS }}
      >
        <div className="flex items-center gap-2 text-accent">
          <Microscope size={14} />
          <span className="text-xs">{specimen.kind} · {specimen.magnification}</span>
        </div>
        <h3 className="font-serif text-3xl mt-2 mb-5">{specimen.title}</h3>
        <ol className="space-y-3">
          {specimen.annotations.map((a, i) => (
            <li
              key={a.label}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className={`flex gap-3 p-2 -mx-2 rounded-xl transition-colors cursor-default ${active === i ? 'bg-white/10' : ''}`}
            >
              <span className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold border ${active === i ? 'bg-accent border-white text-white' : 'border-accent/60 text-accent'}`}>{i + 1}</span>
              <div>
                <div className="text-xs text-white/90">{a.label}</div>
                <p className="text-xs text-white/60 leading-relaxed mt-1">{a.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </motion.aside>
      </div>

      <motion.button
        onClick={onClose}
        className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ delay: 0.8 }}
        aria-label="Close microscope view"
      >
        <X size={18} />
      </motion.button>
    </motion.div>,
    document.body,
  );
};
