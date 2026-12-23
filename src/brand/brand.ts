// Data Reef brandmarks: six photo-filled "D" marks that share one silhouette.
// One mark is drawn at random per visit; the loader shuffles through the set
// and lands on it, and the rest of the app shows that same mark.

const asset = (file: string) => new URL(`../../images/brand/${file}`, import.meta.url).href;

export interface Brandmark {
  src: string;
  label: string;
}

export const BRANDMARKS: Brandmark[] = [
  { src: asset('mark-1.webp'), label: 'Betta fins' },
  { src: asset('mark-2.webp'), label: 'Clownfish in anemone' },
  { src: asset('mark-3.webp'), label: 'Bubble coral' },
  { src: asset('mark-4.webp'), label: 'Soft coral and anthias' },
  { src: asset('mark-5.webp'), label: 'Reef with blue tang' },
  { src: asset('mark-6.webp'), label: 'Butterflyfish over coral' },
];

/** Wordmark letters "ATA REEF" (no D), drawn as a mask so it takes currentColor. */
export const WORDMARK_TEXT = asset('wordmark-text.svg');
/** Width / height of the letters, and of a single mark, at the same cap height. */
export const WORDMARK_TEXT_RATIO = 1462 / 236;
export const MARK_RATIO = 1341 / 1152;

export const BRAND_COLORS = { orchid: '#DF98E7', shimmer: '#EACB7B' };

/** This visit's mark. */
export const SESSION_MARK_INDEX = Math.floor(Math.random() * BRANDMARKS.length);

export function shuffled<T>(items: T[]): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * A random flip order through the marks that never shows the same mark twice
 * in a row and ends on `end`. `flips` is the total number of frames.
 */
export function shuffleSequence(flips: number, end = SESSION_MARK_INDEX): number[] {
  const all = BRANDMARKS.map((_, i) => i);
  const seq: number[] = [];
  while (seq.length < flips - 1) {
    for (const i of shuffled(all)) {
      if (seq.length >= flips - 1) break;
      if (i === seq[seq.length - 1]) continue;
      seq.push(i);
    }
  }
  if (seq[seq.length - 1] === end) seq[seq.length - 1] = all.find(i => i !== end && i !== seq[seq.length - 2])!;
  seq.push(end);
  return seq;
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

let preloaded = false;
export function preloadBrandmarks() {
  if (preloaded || typeof Image === 'undefined') return;
  preloaded = true;
  BRANDMARKS.forEach(m => { const img = new Image(); img.decoding = 'async'; img.src = m.src; });
}
