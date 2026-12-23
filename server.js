// Data Reef Monitorium backend: AI routes (websim-hosted inference via env.AI)
// and the community RSS feed (read from the public Firestore REST API).

// Private per-project database (env.DB). Applied once, before the first request.
export const schema = `
  -- ---- GitHub sync (Admin → GitHub). One connection row; the token never leaves the backend. ----
  CREATE TABLE IF NOT EXISTS github_sync (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    token TEXT, token_kind TEXT, login TEXT, scopes TEXT, connected_by TEXT,
    client_id TEXT, device_code TEXT, device_expires INTEGER,
    repo TEXT, branch TEXT, folder TEXT, excludes TEXT,
    last_commit TEXT, last_version INTEGER, updated_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS github_job_extra (
    job_id INTEGER PRIMARY KEY, opts TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS github_files (
    path TEXT PRIMARY KEY, bucket_key TEXT NOT NULL, sha TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS github_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    version INTEGER NOT NULL, mode TEXT NOT NULL, target TEXT NOT NULL, repo TEXT NOT NULL,
    base_commit TEXT NOT NULL, base_tree TEXT NOT NULL, tree TEXT NOT NULL,
    todo TEXT NOT NULL, done TEXT NOT NULL, drops TEXT NOT NULL,
    files_total INTEGER NOT NULL, bytes_total INTEGER NOT NULL, steps INTEGER NOT NULL DEFAULT 0,
    message TEXT NOT NULL, status TEXT NOT NULL, error TEXT, commit_sha TEXT, url TEXT,
    started_by TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
  );
`;

const FIREBASE = {
  projectId: "studio-5586811412-9a35c",
  databaseId: "ai-studio-e97abb85-9a2d-44ff-b3ea-b4ee0470873d",
};

const TOOLS = [
  { id: "surface", title: "The Surface", category: "Spatial Intelligence", path: "/surface-tool",
    description: "Specialized spatial analysis of surface-level metabolic indicators and atmospheric interactions." },
  { id: "dashboard", title: "Monitorium Hub", category: "Monitoring", path: "/tools/monitorium",
    description: "Comprehensive system-wide visualization and real-time monitoring of global sustainability metrics." },
  { id: "annotation", title: "Annotation Lab", category: "Research", path: "/tools/monitorium/reef",
    description: "Scholarly collaboration layer for marking up and documenting specific environmental anomalies." },
  { id: "search", title: "Cognitive Search", category: "AI Engine", path: "/tools/monitorium/sdg",
    description: "NL-powered research agent for extracting multi-dimensional proof from global datasets." },
];

const json = (data, status = 200) => Response.json(data, { status });

// Convert Gemini-style `contents` into chat messages.
function partsToContent(parts) {
  const out = [];
  for (const p of parts || []) {
    if (typeof p === "string") out.push({ type: "text", text: p });
    else if (p.text) out.push({ type: "text", text: p.text });
    else if (p.inlineData) {
      out.push({ type: "image_url", image_url: { url: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}` } });
    }
  }
  if (out.every((c) => c.type === "text")) return out.map((c) => c.text).join("\n");
  return out;
}

function contentsToMessages(contents) {
  if (contents == null) return [];
  if (typeof contents === "string") return [{ role: "user", content: contents }];
  if (Array.isArray(contents)) {
    if (contents.length && (contents[0].parts || contents[0].role)) {
      return contents.map((c) => ({
        role: c.role === "model" ? "assistant" : "user",
        content: partsToContent(c.parts),
      }));
    }
    return [{ role: "user", content: partsToContent(contents) }];
  }
  if (contents.parts) return [{ role: "user", content: partsToContent(contents.parts) }];
  return [{ role: "user", content: String(contents) }];
}

function systemText(config) {
  const s = config?.systemInstruction;
  if (!s) return null;
  if (typeof s === "string") return s;
  if (s.parts) return s.parts.map((p) => p.text || "").join("\n");
  return null;
}

async function chat(env, messages, config = {}) {
  const sys = systemText(config);
  const all = sys ? [{ role: "system", content: sys }, ...messages] : messages;
  const wantJson = config.responseMimeType === "application/json";
  const { content } = await env.AI.chat({ messages: all, ...(wantJson ? { json: true } : {}) });
  return content || "";
}

const ASPECTS = ["1:1", "16:9", "21:9", "2:3", "3:2", "4:5", "5:4", "9:16", "9:21", "4:3", "3:4"];

async function handleGenerate(env, body) {
  const { contents, config } = body || {};
  if (config?.imageConfig) {
    const prompt = contentsToMessages(contents).map((m) => (typeof m.content === "string" ? m.content : "")).join("\n");
    const ar = config.imageConfig.aspectRatio;
    const { url } = await env.AI.generateImage({ prompt, aspectRatio: ASPECTS.includes(ar) ? ar : "21:9" });
    return { imageUrl: url, text: "" };
  }
  const text = await chat(env, contentsToMessages(contents), config);
  return { text, candidates: [{ content: { parts: [{ text }] } }] };
}

async function handleSearch(env, body) {
  const { query: userQuery, metrics } = body || {};
  if (!userQuery || typeof userQuery !== "string") return json({ error: "Invalid query parameter" }, 400);
  const metricContext = metrics
    ? Object.values(metrics).map((m) => ({ id: m.id, label: m.label, stress: m.stress, layer: m.layer || "unknown", impact: m.impact }))
    : [];
  const text = await chat(env, [{
    role: "user",
    content: `User Query: "${userQuery}"
Available Metrics Context: ${JSON.stringify(metricContext)}
Available Tools Context: ${JSON.stringify(TOOLS)}
Task: 1. Identify matching metric IDs. 2. Identify matching tool IDs. 3. Provide explanation.
Return as JSON with metricIds (array of strings), matchedTools (array of {id, title, path, category, description}), explanation (string).`,
  }], { responseMimeType: "application/json" });
  let parsed = {};
  try { parsed = JSON.parse(text); } catch { parsed = { metricIds: [], explanation: text }; }
  if (Array.isArray(parsed.matchedTools)) {
    parsed.matchedTools = parsed.matchedTools.map((t) => TOOLS.find((v) => v.id === t.id) || t);
  }
  if (!Array.isArray(parsed.metricIds)) parsed.metricIds = [];
  return json(parsed);
}

// --- RSS -------------------------------------------------------------------

const esc = (s) => String(s ?? "").replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));

function fsValue(v) {
  if (!v) return undefined;
  if ("stringValue" in v) return v.stringValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("integerValue" in v) return Number(v.integerValue);
  return undefined;
}

async function handleRss(request) {
  const origin = new URL(request.url).origin;
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/${FIREBASE.databaseId}/documents:runQuery`;   // public read; no API key needed
  let items = [];
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "posts" }],
          orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }],
          limit: 20,
        },
      }),
    });
    const rows = res.ok ? await res.json() : [];
    items = rows.filter((r) => r.document).map((r) => {
      const f = r.document.fields || {};
      const text = fsValue(f.text) || "";
      return {
        id: r.document.name.split("/").pop(),
        title: text ? text.slice(0, 50) + (text.length > 50 ? "..." : "") : "New Post",
        text,
        author: fsValue(f.authorName) || "Anonymous",
        date: new Date(fsValue(f.createdAt) || Date.now()).toUTCString(),
      };
    });
  } catch {}
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Data Reef Community Feed</title>
<description>Latest updates from the Data Reef community</description>
<link>${origin}/</link>
<language>en</language><ttl>60</ttl>
${items.map((i) => `<item><title>${esc(i.title)}</title><description>${esc(i.text)}</description><link>${origin}/#/</link><guid isPermaLink="false">${esc(i.id)}</guid><author>${esc(i.author)}</author><pubDate>${i.date}</pubDate></item>`).join("\n")}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml" } });
}

// ---- GitHub sync (Admin → GitHub) -------------------------------------------------------------
// Pushes this project's files (as saved in a Websim version) to a GitHub repository, like AI Studio's GitHub export.
// - The token lives only in github_sync (private DB). It is never returned to the browser.
// - Connect / disconnect / choose repository: project owner only. Check and push: owner or admins.
// - A push is a resumable job. The Admin page reads changed files straight from Websim's file API (fast; it allows
//   this project's own origin) and sends them in batches to /push/upload, which checks each file's hash and uploads
//   what differs. Where the browser can't read them (e.g. the local preview), /push/step reads them here instead.
// - Text files go inline in tree requests; binaries use the blob API. Unchanged files are never re-uploaded, and a
//   new push reuses what a failed or cancelled push already uploaded.
// - Never force-pushes. Files edited on GitHub since the last push count as conflicts; those pushes go to a
//   review branch (websim/v<version>) with a pull-request link unless the owner chooses to overwrite.
const GH_PROJECT = 'zft8n8rsqtenxb10lwv7';
const GH_API = 'https://api.github.com';
const GH_UA = 'data-reef-github-sync';
const GH_RECONNECT = 'GitHub rejected the token. Reconnect GitHub in Admin.';
const GH_DEFAULT_EXCLUDES = '.memory/\n.websim.json\n.websim-manifest.json\nenv.js';
// Files that hold keys are left out of every push, whatever the exclude list says (env.example.js is still pushed).
const GH_ALWAYS_EXCLUDE = 'env.js\n.env\n.env.*';
const GH_KEEP = new Set(['.env.example']);
// What GitHub's push protection commonly blocks; used to name the file when GitHub refuses a push for a secret.
const GH_SECRETS = [
  ['Google API key', /AIza[0-9A-Za-z_-]{35}/],
  ['GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})/],
  ['Anthropic API key', /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ['OpenAI API key', /\bsk-(proj-)?[A-Za-z0-9_-]{32,}/],
  ['Mapbox secret token', /\bsk\.eyJ[A-Za-z0-9._-]{20,}/],
  ['AWS access key', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['Slack token', /\bxox[abposr]-[A-Za-z0-9-]{10,}/],
  ['Stripe key', /\b[sr]k_live_[A-Za-z0-9]{20,}/],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];
// Keys removed from the pushed copy of every text file (Websim keeps the real file). Each becomes a placeholder
// that is still valid inside a string, so the code on GitHub reads the same, minus the key.
const GH_REDACT = [
  ['GOOGLE_API_KEY', /AIza[0-9A-Za-z_-]{35}/g],
  ['GITHUB_TOKEN', /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})/g],
  ['ANTHROPIC_API_KEY', /\bsk-ant-[A-Za-z0-9_-]{20,}/g],
  ['OPENAI_API_KEY', /\bsk-(proj-)?[A-Za-z0-9_-]{32,}/g],
  ['MAPBOX_TOKEN', /\b[ps]k\.eyJ[A-Za-z0-9._-]{20,}/g],
  ['AWS_ACCESS_KEY', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/g],
  ['SLACK_TOKEN', /\bxox[abposr]-[A-Za-z0-9-]{10,}/g],
  ['STRIPE_KEY', /\b[sr]k_live_[A-Za-z0-9]{20,}/g],
  ['PRIVATE_KEY', /-----BEGIN ([A-Z ]*)PRIVATE KEY-----[\s\S]*?-----END \1PRIVATE KEY-----/g],
];
function ghRedact(text) {
  const found = [];
  for (const [name, re] of GH_REDACT) text = text.replace(re, () => { found.push(name); return `YOUR_${name}`; });
  return { text, found };
}
const GH_STEP_FILES = 12, GH_STEP_BYTES = 4e6, GH_STEP_MS = 20000, GH_UPLOAD_MAX = 12e6;
// Cloudflare caps outbound requests per invocation (50 on the free plan). Each binary file is one GitHub blob upload,
// so one request uploads at most this many; the rest stay queued, and the final commit always gets a request of its own.
const GH_BLOBS_PER_CALL = 30;
const GH_REPO_RE = /^[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/;
const GH_BRANCH_RE = /^(?!\/|.*\/\/|.*\.\.|.*\/$|.*\.lock$)[A-Za-z0-9._\/-]{1,100}$/;
const ghUtf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

class GhError extends Error {
  constructor(msg, status = 400, extra = {}) { super(msg); this.status = status; this.extra = extra; }
}
const ghRef = b => b.split('/').map(encodeURIComponent).join('/');

async function gh(token, path, { method = 'GET', body } = {}) {
  const res = await fetch(path.startsWith('https://') ? path : GH_API + path, {
    method, body: body ? JSON.stringify(body) : undefined,
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': GH_UA, ...(body ? { 'content-type': 'application/json' } : {}) },
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (res.ok) return { data, headers: res.headers };
  const msg = String(data?.message || res.statusText || res.status);
  if ((res.status === 403 || res.status === 429) && (res.headers.get('retry-after') || res.headers.get('x-ratelimit-remaining') === '0' || /rate limit/i.test(msg))) {
    const reset = +res.headers.get('x-ratelimit-reset') || 0;
    const wait = +res.headers.get('retry-after') || (reset ? Math.ceil(reset - Date.now() / 1000) : 60);
    throw new GhError('GitHub asked us to slow down.', 429, { retryAfter: Math.min(Math.max(wait, 1), 900) });
  }
  if (res.status === 401) throw new GhError(GH_RECONNECT, 401, { code: 'github_reconnect' });
  const scan = data?.metadata?.secret_scanning;
  if (scan || /repository rule violations|secret detected|push protection/i.test(msg)) {
    const secret = !!scan || /secret/i.test(msg);
    const links = [...new Set(msg.match(/https:\/\/github\.com\/[^\s)"'<>]+/g) || [])];
    const types = (scan?.bypass_placeholders || []).map(p => p.token_type).filter(Boolean);
    const detail = msg.replace(/^repository rule violations found\s*/i, '').split('\n').map(l => l.trim()).filter(Boolean)[0] || '';
    throw new GhError(secret ? 'GitHub blocked the push because it found a secret in the files.'
      : `GitHub’s rules for this repository refused the push${detail ? `: ${detail.slice(0, 200)}` : ''}. Push to a review branch, or change the rule on GitHub.`,
      409, { code: secret ? 'github_secret' : 'github_rules', links, types });
  }
  throw new GhError(`GitHub: ${msg}`, 502, { ghStatus: res.status });
}

async function ghRow(env) { return (await env.DB.prepare('SELECT * FROM github_sync WHERE id = 1').first()) || { id: 1 }; }
async function ghSave(env, fields) {
  const keys = Object.keys({ ...fields, updated_at: 0 });
  const vals = keys.map(k => k === 'updated_at' ? Date.now() : fields[k] ?? null);
  await env.DB.prepare(`INSERT INTO github_sync (id, ${keys.join(',')}) VALUES (1, ${keys.map(() => '?').join(',')})
    ON CONFLICT(id) DO UPDATE SET ${keys.map(k => `${k}=excluded.${k}`).join(',')}`).bind(...vals).run();
}
// Per-job extras (tag/release choices, totals, step log) — a side table, so github_jobs never needs an ALTER.
async function ghOpts(env, id) { return JSON.parse((await env.DB.prepare('SELECT opts FROM github_job_extra WHERE job_id = ?').bind(id).first('opts')) || '{}'); }
async function ghSetOpts(env, id, opts) {
  await env.DB.prepare('INSERT INTO github_job_extra (job_id, opts) VALUES (?, ?) ON CONFLICT(job_id) DO UPDATE SET opts = excluded.opts').bind(id, JSON.stringify(opts)).run();
}

// Exclusion list: one pattern per line. "dir/" = folder, "*.png" = any file of that type, "a/b.js" = exact path.
function ghExcluder(text) {
  const rules = String(text ?? '').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#')).map(p => {
    const dir = p.endsWith('/'), core = p.replace(/^\/+|\/+$/g, '');
    const re = core.split('**').map(part => part.split('*').map(x => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')).join('.*');
    return new RegExp(`${core.includes('/') ? '^' : '(^|/)'}${re}${dir ? '/' : '$'}`);
  });
  return path => rules.some(r => r.test(path));
}

// Recent saved versions, newest first, with the request that made each one.
async function websimVersions() {
  const [pr, vr] = await Promise.all([
    fetch(`https://api.websim.com/api/v1/projects/${GH_PROJECT}`),
    fetch(`https://api.websim.com/api/v1/projects/${GH_PROJECT}/revisions?first=20`),
  ]);
  const current = pr.ok ? (await pr.json())?.project?.current_version : null;
  const list = vr.ok ? ((await vr.json())?.revisions?.data || []) : [];
  const versions = list.map(x => ({ version: x.project_revision?.version, at: x.project_revision?.created_at, draft: !!x.project_revision?.draft,
    deleted: !!x.project_revision?.deleted_at, prompt: String(x.site?.prompt?.text || '').slice(0, 2000) }))
    .filter(v => Number.isInteger(v.version) && !v.deleted).sort((a, b) => b.version - a.version);
  if (!versions.length && !Number.isInteger(current)) throw new GhError(`Couldn't read the project's Websim versions (${pr.status}/${vr.status}).`, 502);
  return { current: Number.isInteger(current) ? current : null, versions };
}
const ghNewest = v => v.versions.find(x => !x.draft)?.version ?? v.current;
async function websimFiles(version) {
  const r = await fetch(`https://api.websim.com/api/v1/projects/${GH_PROJECT}/revisions/${version}/assets`);
  if (r.status === 404) throw new GhError(`Websim version ${version} doesn't exist.`, 404);
  if (!r.ok) throw new GhError(`Couldn't list the project's files (${r.status}).`, 502);
  const { assets } = await r.json();
  return (assets || []).filter(a => a.path && (!a.state || a.state === 'done')).map(a => ({ path: a.path, key: String(a.bucket_key || a.id), size: +a.size || 0 }));
}
// Reading a file's exact source for a version. The Admin page normally does this in the browser (fast, and it is the
// only place HTML reliably comes back as source). Here on the server it is the fallback: Websim's file API first, then
// the project's own host with ?raw=true. Every read is size-checked against the file list, so a "view on Websim"
// wrapper page or a partial download can never be pushed in place of the real file.
async function websimFile(version, path, size) {
  const enc = path.split('/').map(encodeURIComponent).join('/');
  const sources = [
    [`https://api.websim.com/content/projects/${GH_PROJECT}/revisions/${version}/${enc}?raw=true`, { referer: 'https://websim.com/' }],
    [`https://${GH_PROJECT}.c.websim.com/${enc}?v=${version}&raw=true`, {}],
  ];
  let last = '';
  for (const [u, headers] of sources) {
    const r = await fetch(u, { headers }).catch(e => ({ ok: false, status: 'network: ' + e.message }));
    if (r.status === 429) throw new GhError('Websim asked us to slow down.', 429, { retryAfter: 2 });
    if (!r.ok) { last = `${r.status}`; continue; }
    const bytes = new Uint8Array(await r.arrayBuffer());
    if (Number.isInteger(size) && size > 0 && bytes.length !== size) { last = `wrong size, ${bytes.length} bytes instead of ${size}`; continue; }
    return bytes;
  }
  throw new GhError(`This server couldn’t read ${path} from Websim (${last}). Push from the project’s own site, where the browser reads the files.`, 502);
}
async function gitSha(bytes) {
  const head = new TextEncoder().encode(`blob ${bytes.length}\0`);
  const buf = new Uint8Array(head.length + bytes.length);
  buf.set(head); buf.set(bytes, head.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1', buf))].map(b => b.toString(16).padStart(2, '0')).join('');
}
function ghBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function ghUnbase64(b64) {
  const s = atob(b64), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

// Head commit of the sync branch; creates the branch (from the default branch) or a first commit (empty repo) if needed.
async function ghHead(token, repo, branch) {
  try { return (await gh(token, `/repos/${repo}/git/ref/heads/${ghRef(branch)}`)).data.object.sha; }
  catch (e) { if (![404, 409].includes(e.extra?.ghStatus)) throw e; }
  let { data: info } = await gh(token, `/repos/${repo}`);
  let base = null;
  try { base = (await gh(token, `/repos/${repo}/git/ref/heads/${ghRef(info.default_branch)}`)).data.object.sha; }
  catch (e) { if (![404, 409].includes(e.extra?.ghStatus)) throw e; }
  if (!base) {   // empty repository: the Git Data API needs one commit to build on
    base = (await gh(token, `/repos/${repo}/contents/README.md`, { method: 'PUT', body: { message: 'Start repository', content: btoa(`# ${repo.split('/')[1]}\n\nSynced from Websim.\n`) } })).data.commit.sha;
    info = (await gh(token, `/repos/${repo}`)).data;
    if (info.default_branch === branch) return base;
  }
  await gh(token, `/repos/${repo}/git/refs`, { method: 'POST', body: { ref: `refs/heads/${branch}`, sha: base } });
  return base;
}

// What a push of `version` would do now. Pure comparison; nothing is written.
async function ghPlan(env, row, wanted) {
  const vs = await websimVersions();
  const version = Number.isInteger(wanted) ? wanted : ghNewest(vs);
  const skip = ghExcluder(row.excludes ?? GH_DEFAULT_EXCLUDES), keys = ghExcluder(GH_ALWAYS_EXCLUDE);
  const leaveOut = path => skip(path) || (keys(path) && !GH_KEEP.has(path));
  const files = (await websimFiles(version)).filter(f => !leaveOut(f.path));
  const head = await ghHead(row.token, row.repo, row.branch);
  const { data: commit } = await gh(row.token, `/repos/${row.repo}/git/commits/${head}`);
  const { data: tree } = await gh(row.token, `/repos/${row.repo}/git/trees/${commit.tree.sha}?recursive=1`);
  if (tree.truncated) throw new GhError('This repository is too large to compare file by file. Use an empty repository or a subfolder.', 422);
  const folder = row.folder ? row.folder + '/' : '';
  const remote = new Map(tree.tree.filter(e => e.type === 'blob' && e.path.startsWith(folder)).map(e => [e.path.slice(folder.length), e.sha]));
  const state = new Map((await env.DB.prepare('SELECT path, bucket_key, sha FROM github_files').all()).results.map(r => [r.path, r]));
  const todo = [], conflicts = [], drops = [], live = new Set();
  let unchanged = 0, existing = 0;
  for (const f of files) {
    live.add(f.path);
    const s = state.get(f.path), g = remote.get(f.path);
    if (s && s.bucket_key === f.key) { unchanged++; continue; }   // not changed in Websim since the last push
    if (s && g && g !== s.sha) conflicts.push(f.path);              // changed in Websim AND edited on GitHub
    if (!s && g) existing++;                                         // first push over a file already in the repo
    todo.push({ path: f.path, key: f.key, size: f.size, remote: g || null });
  }
  for (const [p, s] of state) if (!live.has(p)) {
    const g = remote.get(p);
    drops.push({ path: p, remote: !!g });
    if (g && g !== s.sha) conflicts.push(p);
  }
  const meta = vs.versions.find(v => v.version === version);
  return {
    version, head, tree: commit.tree.sha, todo, drops, conflicts, unchanged, existing, prompt: meta?.prompt || '',
    summary: {
      version, current: vs.current, prompt: meta?.prompt || '', files: files.length, unchanged, existing, conflicts,
      added: todo.filter(t => !t.remote).length, changed: todo.filter(t => t.remote).length,
      removed: drops.filter(d => d.remote).length, bytes: todo.reduce((n, t) => n + t.size, 0),
      githubAhead: !!row.last_commit && row.last_commit !== head, olderThanLast: !!row.last_version && version < row.last_version,
    },
  };
}

const ghJobView = (j, o = {}) => {
  if (!j) return null;
  const todo = JSON.parse(j.todo);
  return {
    id: j.id, version: j.version, mode: j.mode, target: j.target, status: j.status, error: j.error, url: j.url, commit: j.commit_sha,
    reconnectFailure: j.status === 'failed' && j.error === GH_RECONNECT,
    total: j.files_total, left: todo.length, leftBytes: todo.reduce((n, t) => n + (t.size || 0), 0), bytesTotal: j.bytes_total,
    message: j.message, startedBy: j.started_by, at: j.updated_at, startedAt: j.created_at, steps: j.steps,
    tag: o.tagName || '', release: o.releaseUrl || '', notes: o.notes || [], ms: o.ms || 0, via: o.via || {}, reused: o.reused || 0,
    log: (o.log || []).slice(-20), redacted: o.redacted || [],
  };
};

// Add a batch of files to the running job: upload what differs from GitHub, grow the tree, save progress.
// got: [{ item, sha, bytes?, b64?, text? }]. Returns false when another tab moved the job on first.
async function ghApply(env, row, job, all, how, t0, extra = {}) {
  try { return await ghApplyBatch(env, row, job, all, how, t0, extra); }
  catch (e) { throw ghSecretWhere(e, all); }
}

// GitHub refused a batch for a secret: find which file and line hold it, and say what to do.
function ghSecretWhere(e, batch) {
  if (e.extra?.code !== 'github_secret') return e;
  const found = [];
  for (const g of batch) {
    let text = g.text;
    if (text == null) try { text = ghUtf8.decode(g.bytes || (g.b64 != null ? ghUnbase64(g.b64) : new Uint8Array())); } catch { continue; }
    if (!text) continue;
    for (const [name, re] of GH_SECRETS) {
      const m = re.exec(text);
      if (m) found.push(`${name} in ${g.item.path} (line ${text.slice(0, m.index).split('\n').length})`);
    }
  }
  const what = found.length ? found.slice(0, 4).join(', ') + (found.length > 4 ? ` and ${found.length - 4} more` : '')
    : `${e.extra.types?.length ? e.extra.types.join(', ').toLowerCase().replace(/_/g, ' ') + ' in ' : ''}one of: ${batch.slice(0, 5).map(g => g.item.path).join(', ')}${batch.length > 5 ? ' …' : ''}`;
  const allow = e.extra.links?.find(u => /unblock-secret/.test(u)) || e.extra.links?.[0];
  return new GhError(`GitHub blocked the push because it found a secret: ${what}. Move it into env.js (never pushed) and save a new Websim version, or add the file to “Files to leave out”.${allow ? ` If it is safe to publish, allow it on GitHub: ${allow}` : ''}`,
    409, { ...e.extra, files: found });
}

async function ghApplyBatch(env, row, job, all, how, t0, extra = {}) {
  const folder = row.folder ? row.folder + '/' : '';
  const entries = [], got = [];
  let blobs = 0;
  const redacted = [];
  for (let g of all) {
    if (g.text != null) {   // take keys out of the copy that goes to GitHub; its hash is what GitHub will hold
      const r = ghRedact(g.text);
      if (r.found.length) {
        g = { ...g, text: r.text, sha: await gitSha(new TextEncoder().encode(r.text)) };
        redacted.push(`${g.item.path} (${[...new Set(r.found)].map(n => n.toLowerCase().replace(/_/g, ' ')).join(', ')})`);
      }
    }
    if (g.sha === g.item.remote) { got.push(g); continue; }   // GitHub already has exactly this file
    const entry = { path: folder + g.item.path, mode: '100644', type: 'blob' };
    if (g.text != null) entry.content = g.text;
    else if (g.b64 != null || g.bytes) {
      if (blobs >= GH_BLOBS_PER_CALL) continue;   // over this request's budget: stays queued for the next one
      blobs++;
      entry.sha = (await gh(row.token, `/repos/${job.repo}/git/blobs`, { method: 'POST', body: { content: g.b64 ?? ghBase64(g.bytes), encoding: 'base64' } })).data.sha;
    }
    else entry.sha = g.sha;   // reused from an earlier push attempt; the blob is already on GitHub
    entries.push(entry);
    got.push(g);
  }
  if (!got.length) return job;
  let tree = job.tree;
  if (entries.length) tree = (await gh(row.token, `/repos/${job.repo}/git/trees`, { method: 'POST', body: { base_tree: tree, tree: entries } })).data.sha;
  const paths = new Set(got.map(g => g.item.path));
  const todo = JSON.parse(job.todo).filter(t => !paths.has(t.path)), done = JSON.parse(job.done);
  for (const g of got) done[g.item.path] = [g.item.key, g.sha];
  const saved = await env.DB.prepare('UPDATE github_jobs SET tree=?, todo=?, done=?, steps=steps+1, updated_at=? WHERE id=? AND steps=? AND status=?')
    .bind(tree, JSON.stringify(todo), JSON.stringify(done), Date.now(), job.id, job.steps, 'running').run();
  if (!saved.meta.changes) return null;
  const o = await ghOpts(env, job.id), ms = Date.now() - t0, bytes = got.reduce((n, g) => n + (g.item.size || 0), 0);
  o.ms = (o.ms || 0) + ms;
  o.via = { ...o.via, [how]: (o.via?.[how] || 0) + got.length };
  o.log = [...(o.log || []), { n: job.steps + 1, how, files: got.length, sent: entries.length, bytes, ms, ...extra }].slice(-300);
  if (redacted.length) o.redacted = [...new Set([...(o.redacted || []), ...redacted])].slice(0, 50);
  await ghSetOpts(env, job.id, o);
  return { ...job, tree, todo: JSON.stringify(todo), done: JSON.stringify(done), steps: job.steps + 1 };
}

// Server-side reading (fallback when the browser can't read Websim's files).
async function ghStep(env, row, job, only) {
  const t0 = Date.now(), got = [];
  let bytes = 0, retryAfter = 0, failure = null;
  const queue = JSON.parse(job.todo).filter(t => !only || t.path === only);
  for (const item of queue) {
    if (got.length >= GH_STEP_FILES || bytes >= GH_STEP_BYTES || Date.now() - t0 >= GH_STEP_MS) break;
    try {
      const data = await websimFile(job.version, item.path, item.size);
      const sha = await gitSha(data);
      let text = null;
      try { text = ghUtf8.decode(data); } catch {}
      got.push(text !== null ? { item, sha, text } : { item, sha, bytes: data });
      bytes += data.length;
    } catch (e) {
      if (e.status === 429) retryAfter = e.extra.retryAfter || 5; else failure = e;
      break;
    }
  }
  const next = got.length ? await ghApply(env, row, job, got, 'server', t0) : job;
  if (!next) return { busy: true };
  if (failure) throw failure;
  if (JSON.parse(next.todo).length || got.length) return { retryAfter };   // the commit gets a request of its own
  return ghFinish(env, row, next);
}

async function ghFinish(env, row, job) {
  const done = JSON.parse(job.done), drops = JSON.parse(job.drops), o = await ghOpts(env, job.id);
  const folder = row.folder ? row.folder + '/' : '';
  let tree = job.tree;
  const gone = drops.filter(d => d.remote).map(d => ({ path: folder + d.path, mode: '100644', type: 'blob', sha: null }));
  if (gone.length) tree = (await gh(row.token, `/repos/${job.repo}/git/trees`, { method: 'POST', body: { base_tree: tree, tree: gone } })).data.sha;
  let commit = job.base_commit, url = `https://github.com/${job.repo}/tree/${ghRef(job.target)}`, target = job.target;
  if (tree !== job.base_tree) {
    commit = (await gh(row.token, `/repos/${job.repo}/git/commits`, { method: 'POST', body: { message: job.message, tree, parents: [job.base_commit] } })).data.sha;
    if (job.mode === 'review') {
      for (let i = 0; ; i++) {
        try { await gh(row.token, `/repos/${job.repo}/git/refs`, { method: 'POST', body: { ref: `refs/heads/${target}`, sha: commit } }); break; }
        catch (e) { if (e.extra?.ghStatus !== 422 || i > 3) throw e; target = `${job.target}-${job.id}${i ? '-' + i : ''}`; }
      }
      url = `https://github.com/${job.repo}/compare/${ghRef(row.branch)}...${ghRef(target)}?expand=1`;
    } else {
      try { await gh(row.token, `/repos/${job.repo}/git/refs/heads/${ghRef(job.target)}`, { method: 'PATCH', body: { sha: commit, force: false } }); }
      catch (e) {
        if (e.extra?.ghStatus === 422) throw new GhError('Someone pushed to GitHub while this push was running. Nothing was changed on the branch. Check again and push.', 409);
        throw e;
      }
      url = `https://github.com/${job.repo}/commit/${commit}`;
    }
  }
  const put = env.DB.prepare('INSERT INTO github_files (path, bucket_key, sha) VALUES (?,?,?) ON CONFLICT(path) DO UPDATE SET bucket_key=excluded.bucket_key, sha=excluded.sha');
  const del = env.DB.prepare('DELETE FROM github_files WHERE path = ?');
  const stmts = [...Object.entries(done).map(([p, [k, s]]) => put.bind(p, k, s)), ...drops.map(d => del.bind(d.path))];
  for (let i = 0; i < stmts.length; i += 100) await env.DB.batch(stmts.slice(i, i + 100));
  await env.DB.prepare('UPDATE github_jobs SET status=?, commit_sha=?, url=?, target=?, updated_at=? WHERE id=?').bind('done', commit, url, target, Date.now(), job.id).run();
  if (job.mode === 'main') await ghSave(env, { last_commit: commit, last_version: job.version });
  // Tag and Release are extras: if GitHub refuses them, the push still counts and the reason is shown.
  const notes = [];
  if (job.mode === 'main' && o.tag) {
    for (let i = 0; i < 5 && !o.tagName; i++) {
      const name = `websim-v${job.version}${i ? '-' + (i + 1) : ''}`;
      try { await gh(row.token, `/repos/${job.repo}/git/refs`, { method: 'POST', body: { ref: `refs/tags/${name}`, sha: commit } }); o.tagName = name; }
      catch (e) { if (e.extra?.ghStatus !== 422) { notes.push(`Tag not created: ${e.message}`); break; } }
    }
    if (o.tagName && o.release) {
      try {
        const { data } = await gh(row.token, `/repos/${job.repo}/releases`, { method: 'POST', body: { tag_name: o.tagName, name: `Websim v${job.version}`, body: job.message } });
        o.releaseUrl = data.html_url;
      } catch (e) { notes.push(`Release not created: ${e.message}`); }
    }
  }
  o.notes = notes;
  await ghSetOpts(env, job.id, o);
  return { done: true, job: ghJobView({ ...job, status: 'done', commit_sha: commit, url, target, todo: '[]', updated_at: Date.now() }, o) };
}

async function ghUser(token) {
  const { data, headers } = await gh(token, '/user');
  return { login: data.login, scopes: headers.get('x-oauth-scopes') || '', expires: headers.get('github-authentication-token-expiration') || '' };
}

async function ghConnect(env, row, token, kind, username) {
  let user, repositoryWarning = '';
  try {
    user = await ghUser(token);
    if (row.repo) {
      try {
        const { data } = await gh(token, `/repos/${row.repo}`);
        if (!data?.permissions?.push) repositoryWarning = `@${user.login} needs push access to ${row.repo}.`;
      } catch (e) {
        if (![403, 404].includes(e.extra?.ghStatus)) throw e;
        repositoryWarning = `GitHub would not allow this credential to access ${row.repo}. Check repository access and any organization approval, or choose another repository.`;
      }
    }
  } catch (e) {
    if (e.extra?.code === 'github_reconnect') throw new GhError('GitHub rejected the new credential. Sign in again or use a fresh token.', 401);
    throw e;
  }
  await ghSave(env, { token, token_kind: kind, login: user.login, scopes: user.scopes, connected_by: username, device_code: null });
  return json({ connected: true, login: user.login, repositoryWarning });
}

// Default commit message: "Websim v78: <first line of the request>", with the full request as the body.
function ghMessage(given, version, prompt) {
  const text = String(given || '').trim().slice(0, 4000);
  if (text.includes('\n')) return text;
  const req = String(prompt || '').trim();
  const subject = text || `Websim v${version}${req ? ': ' + req.split('\n')[0].slice(0, 60) + (req.split('\n')[0].length > 60 ? '…' : '') : ''}`;
  return req ? `${subject}\n\n${req.slice(0, 1500)}\n\nWebsim-Version: ${version}` : `${subject}\n\nWebsim-Version: ${version}`;
}

async function handleGithub(request, env, url, userId) {
  const h = k => request.headers.get(k);
  const signedIn = !!userId && h('x-websim-user-is-anonymous') !== 'true';
  const isOwner = signedIn && userId === h('x-websim-project-owner-id');
  if (!isOwner) return json({ error: 'Only the admin can open the backend' }, 403);
  // State-changing calls must be JSON: a plain cross-site form can't send that without a CORS preflight.
  if (request.method !== 'GET' && !/^application\/json/.test(h('content-type') || '')) return json({ error: 'Send JSON.' }, 415);
  const route = url.pathname.slice('/api/admin/github/'.length).replace(/\/$/, '');
  if (route === 'push/upload' && +h('content-length') > GH_UPLOAD_MAX) return json({ error: 'Batch too large.', tooLarge: true }, 413);
  const body = request.method === 'GET' ? {} : await request.json().catch(() => ({}));
  const ownerOnly = () => { if (!isOwner) throw new GhError('Only the project owner can change the GitHub connection.', 403); };
  const row = await ghRow(env);
  const needToken = () => {
    if (!row.token && row.login) throw new GhError(GH_RECONNECT, 401, { code: 'github_reconnect' });
    if (!row.token) throw new GhError('Connect GitHub first.', 409);
  };
  const needRepo = () => { needToken(); if (!row.repo) throw new GhError('Choose a repository first.', 409); };
  const running = () => env.DB.prepare("SELECT * FROM github_jobs WHERE status='running' ORDER BY id DESC LIMIT 1").first();
  const failJob = async (job, e) => {
    await env.DB.prepare("UPDATE github_jobs SET status='failed', error=?, updated_at=? WHERE id=? AND status='running'").bind(String(e.message).slice(0, 1000), Date.now(), job.id).run();
  };
  try {
    if (route === 'status' && request.method === 'GET') {
      const job = await env.DB.prepare('SELECT * FROM github_jobs ORDER BY id DESC LIMIT 1').first();
      const { results: history } = await env.DB.prepare("SELECT * FROM github_jobs WHERE status = 'done' ORDER BY id DESC LIMIT 10").all();
      const opts = {};
      for (const j of [job, ...history].filter(Boolean)) opts[j.id] ??= await ghOpts(env, j.id);
      return json({
        projectId: GH_PROJECT, isOwner, connected: !!row.token, needsReconnect: !row.token && !!row.login, login: row.login || '', tokenKind: row.token_kind || '', scopes: row.scopes || '',
        clientId: row.client_id || '', devicePending: !!row.device_code && row.device_expires > Date.now(),
        repo: row.repo || '', branch: row.branch || '', folder: row.folder || '', excludes: row.excludes ?? GH_DEFAULT_EXCLUDES,
        lastCommit: row.last_commit || '', lastVersion: row.last_version || null,
        job: job && ghJobView(job, opts[job.id]), history: history.map(j => ghJobView(j, opts[j.id])),
      });
    }
    if (route === 'connection/check' && request.method === 'POST') {
      needToken();
      const user = await ghUser(row.token);
      return json({ connected: true, login: user.login, expires: user.expires });
    }
    if (route === 'versions' && request.method === 'GET') {
      needRepo();
      const vs = await websimVersions();
      return json({ ...vs, newest: ghNewest(vs), lastVersion: row.last_version || null });
    }
    if (route === 'selftest' && request.method === 'GET') {   // can this backend read real source files from Websim?
      const vs = await websimVersions(), v = ghNewest(vs), files = await websimFiles(v);
      const out = [];
      for (const re of [/^index\.html$/, /\.tsx$/, /\.png$/]) {
        const f = files.find(x => re.test(x.path));
        if (!f) continue;
        try { await websimFile(v, f.path, f.size); out.push({ path: f.path, ok: true }); }
        catch (e) { out.push({ path: f.path, ok: false, error: e.message }); }
      }
      return json({ version: v, current: vs.current, files: files.length, checks: out, ok: out.every(c => c.ok) });
    }
    if (route === 'client' && request.method === 'POST') {
      ownerOnly();
      const id = String(body.clientId || '').trim();
      if (id && !/^[A-Za-z0-9._-]{8,64}$/.test(id)) throw new GhError('That doesn’t look like a GitHub OAuth App client ID.');
      await ghSave(env, { client_id: id || null, device_code: null });
      return json({ ok: true });
    }
    if (route === 'device/start' && request.method === 'POST') {
      ownerOnly();
      if (!row.client_id) throw new GhError('Add your GitHub OAuth App client ID first.', 409);
      const r = await fetch('https://github.com/login/device/code', { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json', 'user-agent': GH_UA }, body: JSON.stringify({ client_id: row.client_id, scope: 'repo' }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.device_code) throw new GhError(`GitHub didn’t accept that client ID${d.error_description ? ` (${d.error_description})` : ''}. Check the ID, and that “Enable Device Flow” is ticked in the OAuth App’s settings.`, 502);
      await ghSave(env, { device_code: d.device_code, device_expires: Date.now() + d.expires_in * 1000 });
      return json({ userCode: d.user_code, verificationUri: d.verification_uri, interval: d.interval || 5, expiresIn: d.expires_in });
    }
    if (route === 'device/poll' && request.method === 'POST') {
      ownerOnly();
      if (!row.device_code || row.device_expires < Date.now()) throw new GhError('The sign-in code expired. Start again.', 410);
      const r = await fetch('https://github.com/login/oauth/access_token', { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json', 'user-agent': GH_UA }, body: JSON.stringify({ client_id: row.client_id, device_code: row.device_code, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' }) });
      const d = await r.json().catch(() => ({}));
      if (d.error === 'authorization_pending') return json({ pending: true });
      if (d.error === 'slow_down') return json({ pending: true, interval: d.interval });
      if (!d.access_token) { await ghSave(env, { device_code: null }); throw new GhError(d.error === 'access_denied' ? 'Sign-in was cancelled on GitHub.' : (d.error_description || 'GitHub sign-in failed. Start again.'), 400); }
      await ghSave(env, { device_code: null });
      return await ghConnect(env, row, d.access_token, 'device', h('x-websim-username'));
    }
    if (route === 'token' && request.method === 'POST') {
      ownerOnly();
      const token = String(body.token || '').trim();
      if (!/^[A-Za-z0-9_]{20,255}$/.test(token)) throw new GhError('Paste a GitHub token (it starts with github_pat_ or ghp_).');
      return await ghConnect(env, row, token, 'token', h('x-websim-username'));
    }
    if (route === 'disconnect' && request.method === 'POST') {
      ownerOnly();
      await ghSave(env, { token: null, token_kind: null, login: null, scopes: null, device_code: null });
      await env.DB.prepare("UPDATE github_jobs SET status='cancelled', updated_at=? WHERE status='running'").bind(Date.now()).run();
      return json({ ok: true });
    }
    if (route === 'repos' && request.method === 'GET') {
      ownerOnly(); needToken();
      const { data } = await gh(row.token, '/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization_member');
      return json({ repos: (data || []).filter(r => r.permissions?.push).map(r => ({ name: r.full_name, private: r.private, branch: r.default_branch })) });
    }
    if (route === 'repo' && request.method === 'POST') {
      ownerOnly(); needToken();
      const folder = String(body.folder ?? '').trim().replace(/^\/+|\/+$/g, '');
      if (folder && (!/^[A-Za-z0-9._\/ -]{1,200}$/.test(folder) || folder.split('/').some(s => !s || s === '.' || s === '..'))) throw new GhError('The folder must be a plain path like site or apps/academy.');
      const excludes = String(body.excludes ?? GH_DEFAULT_EXCLUDES).slice(0, 4000);
      let repo, branch = String(body.branch || '').trim();
      if (branch && !GH_BRANCH_RE.test(branch)) throw new GhError('That branch name isn’t valid.');   // before anything is created on GitHub
      if (body.create) {
        const name = String(body.name || '').trim();
        if (!/^[A-Za-z0-9_.-]{1,100}$/.test(name)) throw new GhError('Repository names can use letters, numbers, - _ and .');
        const { data } = await gh(row.token, '/user/repos', { method: 'POST', body: { name, private: body.private !== false, auto_init: true, description: 'Synced from Websim' } });
        repo = data.full_name; branch ||= data.default_branch || 'main';
      } else {
        repo = String(body.repo || '').trim();
        if (!GH_REPO_RE.test(repo)) throw new GhError('Choose a repository (owner/name).');
        const { data } = await gh(row.token, `/repos/${repo}`);
        if (!data.permissions?.push) throw new GhError(`@${row.login} can’t push to ${data.full_name}.`, 403);
        repo = data.full_name; branch ||= data.default_branch || 'main';
      }
      if (!GH_BRANCH_RE.test(branch)) throw new GhError('That branch name isn’t valid.');
      const moved = repo !== row.repo || folder !== (row.folder || '') || branch !== row.branch;
      if (moved) {
        if (await running()) throw new GhError('Finish or cancel the running push first.', 409);
        await env.DB.prepare('DELETE FROM github_files').run();   // a new destination starts from a full comparison
      }
      await ghSave(env, { repo, branch, folder, excludes, ...(moved ? { last_commit: null, last_version: null } : {}) });
      return json({ repo, branch, folder });
    }
    const version = body.version == null ? undefined : +body.version;
    if (version !== undefined && (!Number.isInteger(version) || version < 1)) throw new GhError('Choose a Websim version.');
    if (route === 'plan' && request.method === 'POST') {
      needRepo();
      const { summary } = await ghPlan(env, row, version);
      return json(summary);
    }
    if (route === 'push/start' && request.method === 'POST') {
      needRepo();
      const live = await running();
      if (live) return json({ job: ghJobView(live, await ghOpts(env, live.id)), resumed: true });
      const mode = body.mode === 'review' ? 'review' : 'main';
      const plan = await ghPlan(env, row, version);
      if (!plan.todo.length && !plan.drops.length) return json({ upToDate: true, summary: plan.summary });
      if (mode === 'main' && plan.conflicts.length && body.overwrite !== true) return json({ error: 'Some files were also edited on GitHub.', conflicts: plan.conflicts, summary: plan.summary }, 409);
      // Reuse what the last failed/cancelled push to this destination already uploaded (same Websim file → same hash).
      const interrupted = await env.DB.prepare("SELECT done FROM github_jobs WHERE status='failed' AND repo=? AND version=? AND error=? ORDER BY id DESC LIMIT 1").bind(row.repo, plan.version, GH_RECONNECT).first();
      const prev = interrupted || await env.DB.prepare("SELECT done FROM github_jobs WHERE status IN ('failed','cancelled') AND repo=? AND created_at > ? ORDER BY id DESC LIMIT 1").bind(row.repo, Date.now() - 7 * 864e5).first();
      const known = prev ? JSON.parse(prev.done) : {};
      const message = ghMessage(body.message, plan.version, plan.prompt);
      const now = Date.now();
      const r = await env.DB.prepare(`INSERT INTO github_jobs (version, mode, target, repo, base_commit, base_tree, tree, todo, done, drops, files_total, bytes_total, message, status, started_by, created_at, updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(plan.version, mode, mode === 'review' ? `websim/v${plan.version}` : row.branch, row.repo,
        plan.head, plan.tree, plan.tree, JSON.stringify(plan.todo), '{}', JSON.stringify(plan.drops), plan.todo.length, plan.summary.bytes,
        message, 'running', h('x-websim-username') || '', now, now).run();
      let job = await env.DB.prepare('SELECT * FROM github_jobs WHERE id = ?').bind(r.meta.last_row_id).first();
      const opts = { tag: mode === 'main' && body.tag !== false, release: mode === 'main' && body.release === true };
      await ghSetOpts(env, job.id, opts);
      const reuse = plan.todo.filter(t => known[t.path]?.[0] === t.key).map(t => ({ item: t, sha: known[t.path][1] }));
      try {
        if (reuse.length) {
          try { job = await ghApply(env, row, job, reuse, 'reused', Date.now()) || job; await ghSetOpts(env, job.id, { ...await ghOpts(env, job.id), reused: reuse.length }); }
          catch (e) { if (!(e instanceof GhError) || e.status === 401) throw e; }   // GitHub no longer has those blobs: read them again
        }
        if (!JSON.parse(job.todo).length) return json(await ghFinish(env, row, job));
      } catch (e) {
        if (e.status === 401 || /^github_(secret|rules)$/.test(e.extra?.code || '')) await failJob(job, e);
        throw e;
      }
      return json({ job: ghJobView(job, await ghOpts(env, job.id)), summary: plan.summary });
    }
    if (route === 'push/todo' && request.method === 'GET') {
      const job = await running();
      if (!job) return json({ error: 'No push is running.' }, 404);
      return json({ version: job.version, steps: job.steps, todo: JSON.parse(job.todo).map(({ path, key, size, remote }) => ({ path, key, size, remote })) });
    }
    if (route === 'push/upload' && request.method === 'POST') {
      needRepo();
      const job = await running();
      if (!job) return json({ error: 'No push is running.' }, 404);
      if (body.steps !== job.steps) return json({ busy: true, job: ghJobView(job, await ghOpts(env, job.id)) });
      const t0 = Date.now(), todo = new Map(JSON.parse(job.todo).map(t => [t.path, t]));
      const files = Array.isArray(body.files) ? body.files.slice(0, 200) : [];
      if (!files.length) throw new GhError('Nothing to upload.');
      const got = [];
      for (const f of files) {
        const item = todo.get(f?.path);
        if (!item) continue;   // already done (e.g. by another tab)
        if (!/^[0-9a-f]{40}$/.test(f.sha || '')) throw new GhError(`Bad hash for ${f.path}.`);
        if (f.same) {
          if (f.sha !== item.remote) throw new GhError(`${f.path} isn’t the same as GitHub’s copy.`);
          got.push({ item, sha: f.sha });
          continue;
        }
        let bytes;
        if (typeof f.text === 'string') bytes = new TextEncoder().encode(f.text);
        else if (typeof f.b64 === 'string') { try { bytes = ghUnbase64(f.b64); } catch { throw new GhError(`${f.path} arrived damaged. Try again.`); } }
        else throw new GhError(`No content for ${f.path}.`);
        if (bytes.length !== item.size && item.size) throw new GhError(`${f.path} arrived with the wrong size. Try again.`);
        if (await gitSha(bytes) !== f.sha) throw new GhError(`${f.path} arrived damaged. Try again.`);
        got.push(typeof f.text === 'string' ? { item, sha: f.sha, text: f.text } : { item, sha: f.sha, b64: f.b64 });
      }
      if (!got.length) return json({ busy: true, job: ghJobView(job, await ghOpts(env, job.id)) });
      // Spot check: one non-HTML file per batch is read here from Websim and must match what the browser sent.
      // If this server can't read it (some runtimes can't reach Websim's file API), the batch is just unverified.
      const small = got.filter(g => g.item.size < 1e6 && !/\.html?$/i.test(g.item.path)), probe = small[Math.floor(Math.random() * small.length)];
      let checked = false;
      if (probe) {
        let theirs = null;
        try { theirs = await gitSha(await websimFile(job.version, probe.item.path, probe.item.size)); } catch {}
        if (theirs && theirs !== probe.sha) { const e = new GhError(`${probe.item.path} didn’t match Websim’s copy. The push was stopped.`, 409); await failJob(job, e); throw e; }
        checked = !!theirs;
      }
      let next;
      try { next = await ghApply(env, row, job, got, 'browser', t0, { checked }); }
      catch (e) { if (e instanceof GhError && e.status === 429) return json({ retryAfter: e.extra.retryAfter, job: ghJobView(job, await ghOpts(env, job.id)) }); await failJob(job, e); throw e; }
      if (!next) return json({ busy: true, job: ghJobView(job, await ghOpts(env, job.id)) });
      // the commit is made by the next /push/step, in a request of its own (Cloudflare's per-request limit)
      return json({ job: ghJobView(next, await ghOpts(env, job.id)), ms: Date.now() - t0 });
    }
    if (route === 'push/step' && request.method === 'POST') {
      needRepo();
      const job = await running();
      if (!job) return json({ error: 'No push is running.' }, 404);
      try {
        const out = await ghStep(env, row, job, typeof body.only === 'string' ? body.only : null);
        const fresh = await env.DB.prepare('SELECT * FROM github_jobs WHERE id = ?').bind(job.id).first();
        return json({ ...out, job: out.job || ghJobView(fresh, await ghOpts(env, job.id)) });
      } catch (e) {
        if (e instanceof GhError && e.status === 429) return json({ retryAfter: e.extra.retryAfter, job: ghJobView(job) });
        await failJob(job, e);
        throw e;
      }
    }
    if (route === 'push/cancel' && request.method === 'POST') {
      await env.DB.prepare("UPDATE github_jobs SET status='cancelled', updated_at=? WHERE status='running'").bind(Date.now()).run();
      return json({ ok: true });
    }
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    if (e.extra?.code === 'github_reconnect' && row.token) {
      await env.DB.prepare('UPDATE github_sync SET token=NULL, updated_at=? WHERE id=1 AND token=?').bind(Date.now(), row.token).run();
    }
    if (e instanceof GhError) return json({ error: e.message, ...e.extra }, e.status);
    console.error(e);
    return json({ error: 'GitHub sync failed: ' + String(e.message || e).slice(0, 200) }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    // Admin badge: the signed-in Websim project owner is the admin (same rule handleGithub uses).
    if (pathname === "/api/admin/me") {
      const userId = request.headers.get("x-websim-user-id");
      const signedIn = !!userId && request.headers.get("x-websim-user-is-anonymous") !== "true";
      return json({ isAdmin: signedIn && userId === request.headers.get("x-websim-project-owner-id") });
    }
    if (pathname.startsWith('/api/admin/github/')) return handleGithub(request, env, url, request.headers.get('x-websim-user-id'));
    try {
      if (pathname === "/api/health") {
        return json({ status: "ok", service: "Data Reef Monitorium API", time: new Date().toISOString() });
      }
      if (pathname === "/api/rss") return handleRss(request);
      if (request.method !== "POST") return json({ error: "Not found" }, 404);

      const body = await request.json().catch(() => ({}));
      if (pathname === "/api/ai/search") return handleSearch(env, body);
      if (pathname === "/api/ai/generate") return json(await handleGenerate(env, body));
      if (pathname === "/api/ai/summarize") {
        const summary = await chat(env, [{
          role: "user",
          content: `Summarize the state of Data Reef Monitorium given Global Health: ${body.globalHealth} and metrics: ${JSON.stringify(body.metrics)}`,
        }]);
        return json({ summary: summary || "System stable." });
      }
      if (pathname === "/api/ai/chat") {
        const history = contentsToMessages(Array.isArray(body.history) ? body.history : []);
        const text = await chat(env, [...history, { role: "user", content: String(body.message || "") }], body.config || {});
        return json({ text });
      }
      return json({ error: "Not found" }, 404);
    } catch (err) {
      return json({ error: "AI processing failed", message: String(err?.message || err) }, 500);
    }
  },
};
