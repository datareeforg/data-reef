/**
 * FieldNotes: a field-researcher's journal that logs entries as the reader
 * reaches given scroll depths inside each Data Reef section.
 */
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NotebookPen, ChevronLeft, ChevronRight, Minus } from 'lucide-react';
import { FIELD_NOTES, FIELD_RESEARCHER, FieldNote } from '../../data/fieldNotes.ts';

const AUTO_COLLAPSE_MS = 14000;

/** 0 when the section's top reaches 60% of the viewport, 1 when its bottom does. */
function sectionDepth(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const line = window.innerHeight * 0.6;
  return (line - rect.top) / rect.height;
}

export const FieldNotes: React.FC = () => {
  const [logged, setLogged] = useState<FieldNote[]>([]);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const loggedIds = useRef(new Set<string>());

  // Watch scroll depth per section and log entries as their thresholds are crossed
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const fresh: FieldNote[] = [];
      for (const note of FIELD_NOTES) {
        if (loggedIds.current.has(note.id)) continue;
        const el = document.getElementById(note.section);
        if (!el) continue;
        const d = sectionDepth(el);
        if (d >= note.depth && d <= 1) {
          loggedIds.current.add(note.id);
          fresh.push(note);
        }
      }
      if (fresh.length) {
        // When jumping past several triggers at once, only surface the latest
        setLogged(prev => {
          const next = [...prev, ...fresh];
          setIndex(next.length - 1);
          return next;
        });
        setOpen(true);
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    window.addEventListener('scroll', onScroll, { passive: true });
    check();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  // Fold back to a tab after a while unless the reader is engaging with it
  useEffect(() => {
    if (!open || hovered || pinned) return;
    const t = setTimeout(() => setOpen(false), AUTO_COLLAPSE_MS);
    return () => clearTimeout(t);
  }, [open, hovered, pinned, index, logged.length]);

  if (!logged.length) return null;
  const note = logged[index];
  const isLatest = index === logged.length - 1;

  return (
    <div
      className="fixed z-[160] left-3 right-3 md:left-auto md:right-8 md:w-[340px] dock-bottom-2 flex flex-col items-end pointer-events-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.aside
            key="panel"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            onClick={() => setPinned(true)}
            className="pointer-events-auto w-full bg-surface/95 backdrop-blur-xl text-fg rounded-2xl border border-line shadow-[0_24px_60px_rgba(0,0,0,0.35)] overflow-hidden"
            aria-live="polite"
          >
            <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-dashed border-current/15">
              <div className="flex items-center gap-2">
                <NotebookPen size={14} className="text-accent" />
                <span className="text-xs opacity-70">Field Notes · {note.layer}</span>
              </div>
              <button
                onClick={e => { e.stopPropagation(); setOpen(false); setPinned(false); }}
                className="p-1 opacity-50 hover:opacity-100"
                aria-label="Minimise field notes"
              >
                <Minus size={14} />
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="px-4 py-3 space-y-2 bg-[repeating-linear-gradient(transparent,transparent_27px,rgba(90,90,64,0.08)_28px)]"
              >
                <div className="text-xs text-data">{note.station}</div>
                <p className="font-sans text-sm md:text-base leading-[28px] font-semibold">{note.text}</p>
                <div className="text-xs opacity-50 text-right">{FIELD_RESEARCHER}</div>
              </motion.div>
            </AnimatePresence>

            {logged.length > 1 && (
              <div className="flex items-center justify-between px-3 py-2 border-t border-current/10">
                <button
                  onClick={e => { e.stopPropagation(); setIndex(i => Math.max(0, i - 1)); }}
                  disabled={index === 0}
                  className="p-1 opacity-60 hover:opacity-100 disabled:opacity-20"
                  aria-label="Previous entry"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-xs opacity-50">
                  Entry {index + 1} / {logged.length}{isLatest ? ' · latest' : ''}
                </span>
                <button
                  onClick={e => { e.stopPropagation(); setIndex(i => Math.min(logged.length - 1, i + 1)); }}
                  disabled={isLatest}
                  className="p-1 opacity-60 hover:opacity-100 disabled:opacity-20"
                  aria-label="Next entry"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </motion.aside>
        ) : (
          <motion.button
            key="tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onClick={() => { setOpen(true); setPinned(true); }}
            className="pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface/90 backdrop-blur-xl border border-line shadow-xl text-fg"
          >
            <NotebookPen size={14} className="text-accent" />
            <span className="text-xs">Field Notes · {logged.length}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
