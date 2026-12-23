// Splash loader: the Data Reef 3D brandmarks flick past in random order,
// slowing like a shuffle settling, land on the main mark (3dbm2), then the
// title fades in. A quiet reef (light rays, bubbles, fish) drifts behind.

const MARKS = [1, 2, 3, 4, 5].map((n) => `images/logos/loader/3dbm${n}.webp`);
const FINAL_MARK = 1; // 3dbm2, the site's logo

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Random flip order that never repeats a mark back-to-back and ends on FINAL_MARK. */
function shuffleSequence(flips: number): number[] {
  const seq: number[] = [];
  while (seq.length < flips - 1) {
    const i = Math.floor(Math.random() * MARKS.length);
    if (i !== seq[seq.length - 1] && !(seq.length === flips - 2 && i === FINAL_MARK)) seq.push(i);
  }
  seq.push(FINAL_MARK);
  return seq;
}

let animationFrameId: number | null = null;
let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let resizeHandler: (() => void) | null = null;
let flipTimer: number | null = null;
let markSettled: (() => void) | null = null;
let settledPromise: Promise<void> = Promise.resolve();

/** How long the title stays on screen after the shuffle lands, before the loader fades. */
const TITLE_HOLD_MS = 1100;

interface Fish { x: number; y: number; size: number; speed: number; frequency: number; color: string; }
interface Bubble { x: number; y: number; size: number; speed: number; opacity: number; }

let fishes: Fish[] = [];
let bubbles: Bubble[] = [];

function ensureDom() {
  let loader = document.getElementById('reef-loader');
  if (!loader) {
    loader = document.createElement('div');
    loader.id = 'reef-loader';
    loader.innerHTML = `
      <div id="app">
        <div id="loader-hero">
          <div id="loader-marks" class="loader-marks" role="img" aria-label="Data Reef Monitorium"></div>
          <h1 class="loader-title">DATA REEF MONITORIUM</h1>
          <span class="loader-tagline">Environmental Evidence &amp; Reef Health</span>
        </div>
      </div>`;
    const rootEl = document.getElementById('root');
    rootEl?.parentNode ? rootEl.parentNode.insertBefore(loader, rootEl) : document.body.appendChild(loader);
  }
  return loader;
}

/** Random-order brandmark shuffle that settles on 3dbm2. */
function runMarkShuffle(loader: HTMLElement) {
  const stack = loader.querySelector<HTMLElement>('#loader-marks');
  if (!stack) return;
  stack.innerHTML = '';
  const imgs = MARKS.map((src) => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.decoding = 'async';
    stack.appendChild(img);
    return img;
  });

  const show = (i: number) => imgs.forEach((img, k) => img.classList.toggle('is-active', k === i));
  const settle = () => {
    show(FINAL_MARK);
    loader.classList.add('is-settled');
    markSettled?.();
  };

  if (prefersReducedMotion()) { settle(); return; }

  const seq = shuffleSequence(10);
  let step = 0;
  let delay = 70;
  const start = () => { flipTimer = window.setTimeout(tick, 60); };
  const tick = () => {
    show(seq[step]);
    step++;
    if (step >= seq.length) { flipTimer = window.setTimeout(settle, 120); return; }
    delay *= 1.2; // decelerate, like a shuffle coming to rest
    flipTimer = window.setTimeout(tick, delay);
  };
  // Wait for the marks to decode (max 800ms) so no flip lands on a blank frame
  const ready = Promise.all(imgs.map((img) => img.decode().catch(() => {})));
  Promise.race([ready, new Promise((r) => setTimeout(r, 800))]).then(start);
}

function startReef(container: HTMLElement) {
  canvas = document.getElementById('reef-loader-canvas') as HTMLCanvasElement;
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'reef-loader-canvas';
    container.prepend(canvas);
  }
  ctx = canvas.getContext('2d');
  if (!ctx) return;

  resizeHandler = () => {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resizeHandler();
  window.addEventListener('resize', resizeHandler);

  // Fish take the brand's colours: orchid, shimmer, coral, reef teal
  const colors = ['#DF98E7', '#EACB7B', '#FF7F50', '#5EEAD4'];
  fishes = Array.from({ length: 22 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: Math.random() * 10 + 6,
    speed: Math.random() * 1.2 + 0.6,
    frequency: Math.random() * 0.02 + 0.01,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  bubbles = Array.from({ length: 30 }, () => ({
    x: Math.random() * window.innerWidth,
    y: window.innerHeight + Math.random() * 200,
    size: Math.random() * 4 + 1.5,
    speed: Math.random() * 1 + 0.4,
    opacity: Math.random() * 0.3 + 0.08,
  }));

  if (prefersReducedMotion()) return;

  let time = 0;
  const animate = () => {
    if (!ctx || !canvas) return;
    time += 0.03;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Light rays
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) {
      const xPos = (canvas.width / 6) * (i + 1) + Math.sin(time * 0.5 + i) * 50;
      const ray = ctx.createLinearGradient(xPos, 0, xPos - 100, canvas.height);
      ray.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
      ray.addColorStop(1, 'transparent');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(xPos - 40, 0);
      ctx.lineTo(xPos + 40, 0);
      ctx.lineTo(xPos - 150, canvas.height);
      ctx.lineTo(xPos - 250, canvas.height);
      ctx.fill();
    }
    ctx.restore();

    for (const b of bubbles) {
      b.y -= b.speed;
      b.x += Math.sin(time + b.y * 0.02) * 0.5;
      if (b.y < -20) { b.y = canvas.height + 20; b.x = Math.random() * canvas.width; }
      ctx.fillStyle = `rgba(255, 255, 255, ${b.opacity})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 0.55;
    for (const f of fishes) {
      f.x += f.speed;
      f.y += Math.sin(f.x * f.frequency + time) * 0.8;
      if (f.x > canvas.width + 50) { f.x = -50; f.y = Math.random() * canvas.height; }
      ctx.fillStyle = f.color;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-f.size * 0.8, 0);
      ctx.lineTo(-f.size * 1.5, -f.size * 0.6);
      ctx.lineTo(-f.size * 1.5, f.size * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    animationFrameId = requestAnimationFrame(animate);
  };
  animate();
}

export function startReefLoader() {
  if (typeof document === 'undefined') return;
  settledPromise = new Promise<void>((resolve) => { markSettled = resolve; });
  const loader = ensureDom();
  const container = loader.querySelector<HTMLElement>('#app') ?? loader;
  runMarkShuffle(loader);
  startReef(container);
}

function teardown() {
  if (resizeHandler) { window.removeEventListener('resize', resizeHandler); resizeHandler = null; }
  if (animationFrameId !== null) { cancelAnimationFrame(animationFrameId); animationFrameId = null; }
  if (flipTimer !== null) { clearTimeout(flipTimer); flipTimer = null; }
  canvas?.remove();
  canvas = null;
  ctx = null;
}

/** Hides the loader once the shuffle has landed and the title has had a moment. */
export function stopReefLoader() {
  if (typeof document === 'undefined') return;
  const hold = prefersReducedMotion() ? 0 : TITLE_HOLD_MS;
  // Safety net: never keep the app hidden longer than 5s
  const landed = Promise.race([settledPromise, new Promise<void>((r) => setTimeout(r, 5000))]);
  landed.then(() => window.setTimeout(() => {
    const loader = document.getElementById('reef-loader');
    if (!loader) { teardown(); return; }
    loader.classList.add('is-leaving');
    window.setTimeout(() => { teardown(); loader.remove(); }, 600);
  }, hold));
}

if (typeof window !== 'undefined') {
  (window as any).startReefLoader = startReefLoader;
  (window as any).stopReefLoader = stopReefLoader;
}
