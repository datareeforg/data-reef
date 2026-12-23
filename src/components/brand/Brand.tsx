import React, { useEffect, useState } from 'react';
import {
  BRANDMARKS, SESSION_MARK_INDEX, WORDMARK_TEXT, WORDMARK_TEXT_RATIO, MARK_RATIO,
  shuffleSequence, prefersReducedMotion,
} from '../../brand/brand.ts';

/** One photo-filled "D" mark. Size it with a height class; width follows. */
export const BrandMark: React.FC<{ index?: number; className?: string }> = ({ index = SESSION_MARK_INDEX, className = '' }) => (
  <img
    src={BRANDMARKS[index].src}
    alt=""
    draggable={false}
    className={`block h-full w-auto select-none ${className}`}
    style={{ aspectRatio: String(MARK_RATIO) }}
  />
);

/** "ATA REEF" letters in currentColor. */
export const Wordmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`block h-full bg-current ${className}`}
    style={{
      aspectRatio: String(WORDMARK_TEXT_RATIO),
      WebkitMask: `url("${WORDMARK_TEXT}") center / contain no-repeat`,
      mask: `url("${WORDMARK_TEXT}") center / contain no-repeat`,
    }}
  />
);

/**
 * The full lockup: the mark stands in as the D of "DATA REEF".
 * Set the height (and colour of the letters) with className.
 */
export const BrandLockup: React.FC<{
  className?: string;
  index?: number;
  wordmarkClassName?: string;
}> = ({ className = 'h-8', index, wordmarkClassName = '' }) => (
  <span role="img" aria-label="Data Reef" className={`inline-flex items-stretch ${className}`}>
    <BrandMark index={index} />
    <Wordmark className={wordmarkClassName} />
  </span>
);

/** Marks flicking in random order, never the same twice running. */
export const BrandShuffle: React.FC<{ className?: string; interval?: number }> = ({ className = 'h-16', interval = 220 }) => {
  const [seq] = useState(() => shuffleSequence(60));
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(() => setStep(s => (s + 1) % seq.length), interval);
    return () => clearInterval(id);
  }, [seq, interval]);

  const current = seq[step];
  return (
    <span className={`relative inline-block ${className}`} style={{ aspectRatio: String(MARK_RATIO) }} role="img" aria-label="Loading">
      {BRANDMARKS.map((m, i) => (
        <img
          key={m.src}
          src={m.src}
          alt=""
          className="absolute inset-0 h-full w-full transition-[opacity,transform] duration-200 ease-out"
          style={{ opacity: i === current ? 1 : 0, transform: i === current ? 'scale(1)' : 'scale(0.94)' }}
        />
      ))}
    </span>
  );
};
