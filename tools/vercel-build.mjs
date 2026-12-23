// Vercel-only build (vercel.json → buildCommand). Websim never runs this file.
// Websim transpiles .ts/.tsx at serve time; Vercel serves files as-is, so here we:
//   1. copy the static site into dist/
//   2. write env.js from Vercel environment variables (env.js is never pushed to GitHub)
//   3. bundle src/main.tsx into dist/src/main.js, leaving import-map packages to the CDN
//   4. point dist/index.html at the bundle
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const OUT = join(ROOT, 'dist');
const SKIP = new Set(['dist', '.git', '.vercel', 'node_modules', '.memory', 'server.js', '.websim.json', '.websim-manifest.json', 'env.example.js']);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);

// 1. Static files (sources are bundled below, so .ts/.tsx are not copied)
for (const name of readdirSync(ROOT)) {
  if (SKIP.has(name)) continue;
  cpSync(join(ROOT, name), join(OUT, name), {
    recursive: true,
    filter: (p) => !(/\.(ts|tsx)$/.test(p) && statSync(p).isFile()),
  });
}

// 2. env.js
const { FIREBASE_API_KEY, MAPBOX_TOKEN } = process.env;
if (FIREBASE_API_KEY && MAPBOX_TOKEN) {
  const envJs = `export const FIREBASE_API_KEY = ${JSON.stringify(FIREBASE_API_KEY)};\nexport const MAPBOX_TOKEN = ${JSON.stringify(MAPBOX_TOKEN)};\n`;
  writeFileSync(join(ROOT, 'env.js'), envJs);
} else if (!existsSync(join(ROOT, 'env.js'))) {
  console.error('Missing FIREBASE_API_KEY and/or MAPBOX_TOKEN. Add them in Vercel → Project → Settings → Environment Variables.');
  process.exit(1);
}
cpSync(join(ROOT, 'env.js'), join(OUT, 'env.js'));

// 3. Bundle. Every import-map entry stays external so the browser still loads it from the CDN.
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
const externals = Object.keys(map.imports).map((k) => (k.endsWith('/') ? `${k}*` : k));
execFileSync('npx', [
  '-y', 'esbuild@0.24.2', 'src/main.tsx',
  '--bundle', '--splitting', '--format=esm', '--target=es2020', '--minify', '--sourcemap',
  '--jsx=automatic', '--outdir=dist/src', '--entry-names=[name]', '--chunk-names=chunks/[name]-[hash]',
  '--log-level=warning',
  ...externals.map((e) => `--external:${e}`),
  '--external:https://*',
], { stdio: 'inherit' });

// 4. index.html → bundled entry
const outHtml = html.replace('src="src/main.tsx"', 'src="src/main.js"');
if (outHtml === html) throw new Error('index.html no longer loads src/main.tsx; update tools/vercel-build.mjs');
writeFileSync(join(OUT, 'index.html'), outHtml);

console.log(`Built ${relative(ROOT, OUT)}/ for Vercel.`);
