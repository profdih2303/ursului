// Natürliche Stimme: fertig aufgenommene Pakete, dazu die Live-Stimme und die Spracherkennung, beide nur auf dem Gerät.
// Nachladen passiert immer von der eigenen App-Adresse, Aufnahmen verlassen das Gerät nie.
const MEDIA = 'urs-media'; // bewusst ohne «ursului-», sonst räumt der Service Worker es bei Updates weg
const subs = new Set(); export const watch = (f) => { subs.add(f); return () => subs.delete(f); };
const ping = () => subs.forEach((f) => f());

let index = { packs: {}, clips: {} }; let models = {}; const have = new Set(); const ram = new Map();
const json = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
const packUrl = (p) => `./voice/${p}.bin?${index.packs[p][1]}`;
const abs = (u) => new URL(u, location.href).href;
const cache = () => caches.open(MEDIA);

export async function boot() {
  [index, models] = await Promise.all([json('./voice/index.json').catch(() => index), json('./models/index.json').catch(() => models)]);
  try {
    const c = await cache(); const urls = new Set((await c.keys()).map((r) => r.url));
    const want = new Set([...Object.keys(index.packs).map((p) => abs(packUrl(p))), ...Object.values(models).flatMap((m) => m.files.flatMap((f) => f.parts.map((x) => abs(partUrl(x)))))]);
    if (Object.keys(index.packs).length && Object.keys(models).length) for (const u of urls) if (!want.has(u)) await c.delete(u);
    have.clear(); urls.forEach((u) => want.has(u) && have.add(u));
  } catch { /* privates Fenster */ }
  ping();
}
const partUrl = (p) => `./models/${p[0]}?${p[1]}`;

/* ---------- Pakete ---------- */
const saved = (u) => have.has(abs(u));
async function bytes(url, onChunk) {
  let c; try { c = await cache(); const hit = await c.match(url); if (hit) return await hit.arrayBuffer(); } catch { /* ohne Cache weiter */ }
  const r = await fetch(url); if (!r.ok) throw new Error('offline');
  const parts = []; const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); onChunk?.(value.length); }
  const blob = new Blob(parts);
  if (c) { await c.put(url, new Response(blob)); have.add(abs(url)); }
  return blob.arrayBuffer();
}
export const hasLine = (t) => Object.hasOwn(index.clips, t);
export async function line(text, v) { // mp3-Daten eines festen Textes, ohne Wunsch mit zufälliger Stimme
  const all = index.clips[text]; if (!all) return null;
  const c = all.find((x) => x[3] === v) || all[Math.floor(Math.random() * all.length)];
  if (!ram.has(c[0])) { const p = bytes(packUrl(c[0])); ram.set(c[0], p); p.catch(() => ram.delete(c[0])); if (ram.size > 6) ram.delete(ram.keys().next().value); }
  return (await ram.get(c[0])).slice(c[1], c[1] + c[2]);
}
export const voicesOf = (t) => (index.clips[t] || []).map((c) => c[3]);
export const prepare = (p) => { if (index.packs[p] && !saved(packUrl(p))) bytes(packUrl(p)).catch(() => {}); };

/* ---------- Herunterladen mit Fortschritt ---------- */
const listOf = (kit) => (kit === 'packs' ? Object.keys(index.packs).map((p) => [packUrl(p), index.packs[p][0]]) : [...(models[kit]?.files || []), ...(models.ort?.files || [])].flatMap((f) => f.parts.map((x) => [partUrl(x), x[2]])));
export const status = (kit) => { const l = listOf(kit); const total = l.reduce((n, x) => n + x[1], 0); return { total, done: l.reduce((n, x) => n + (saved(x[0]) ? x[1] : 0), 0), ready: l.length > 0 && l.every((x) => saved(x[0])), busy: kit in loading, pct: loading[kit] ?? 0 }; };
const loading = {};
export async function download(kit) {
  if (kit in loading) return;
  const l = listOf(kit); const { total, done } = status(kit); let n = done; loading[kit] = n / total; ping();
  try { for (const [u] of l) if (!saved(u)) { let last = 0; await bytes(u, (k) => { n += k; if (Date.now() - last > 200) { last = Date.now(); loading[kit] = n / total; ping(); } }); } } finally { delete loading[kit]; ping(); }
}
export async function remove(kit) { const c = await cache(); for (const [u] of listOf(kit)) { if (kit !== 'packs' && u.includes('/ort') && status(kit === 'voice' ? 'ear' : 'voice').done > 0) continue; await c.delete(u); have.delete(abs(u)); } await stopWorker(); ping(); }

/* ---------- Live-Modelle ---------- */
let worker; let seq = 0; const open = {}; const ready = {};
// Stürzt die Seite beim Laden ab, bleibt die Marke stehen. Dann läuft beim nächsten Mal nur noch eines der Modelle.
const FLAG = 'ursului:loading'; const LITE = 'ursului:lite';
try { if (localStorage.getItem(FLAG)) { localStorage.setItem(LITE, '1'); localStorage.removeItem(FLAG); } } catch { /* egal */ }
export const lite = () => { try { return !!localStorage.getItem(LITE); } catch { return false; } };
const mark = (on) => { try { if (on) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG); } catch { /* egal */ } };
const call = (job, args = {}, move = []) => new Promise((ok, no) => { const id = ++seq; open[id] = [ok, no]; worker.postMessage({ id, do: job, ...args }, move); });
async function file(kit, name) {
  const f = models[kit]?.files.find((x) => x.name === name); if (!f) throw new Error(name);
  const size = f.parts.reduce((n, p) => n + p[2], 0); const out = new Uint8Array(size); let at = 0;
  for (const p of f.parts) { const b = new Uint8Array(await bytes(partUrl(p))); out.set(b, at); at += b.length; }
  return out.buffer;
}
function startWorker() {
  return (ready.ort ||= (async () => {
    worker = new Worker(new URL('./speech/worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = async ({ data }) => {
      if (data.need) { try { const buf = await file(data.kit, data.need); worker?.postMessage({ got: data.n, buf }, [buf]); } catch (e) { worker?.postMessage({ got: data.n, error: String(e) }); } return; }
      const o = open[data.id]; delete open[data.id]; if (data.error) o?.[1](new Error(data.error)); else o?.[0](data.out);
    };
    worker.onerror = (e) => { e.preventDefault?.(); stopWorker(e.message); };
    const wasm = await file('ort', 'ort.wasm'); await call('init', { wasm }, [wasm]);
  })().catch((e) => { stopWorker(); throw e; }));
}
export async function stopWorker(why) { worker?.terminate(); worker = null; for (const k of Object.keys(ready)) delete ready[k]; for (const k of Object.keys(open)) { open[k][1](new Error(why || 'gestoppt')); delete open[k]; } }
export async function wake(kit) {
  if (lite()) { const other = kit === 'voice' ? 'ear' : 'voice'; if (ready[other]) { await ready[other].catch(() => {}); delete ready[other]; await call('free', { what: other }); } }
  await startWorker();
  if (!ready[kit]) { mark(true); ready[kit] = call(kit).finally(() => mark(false)); ready[kit].catch(() => { delete ready[kit]; }); }
  return ready[kit];
}
export const canSpeak = () => status('voice').ready; export const canListen = () => status('ear').ready;
// Merkt sich den letzten Fehler, damit man ihn im Depot beim Testen sieht
let last = ''; const note = (e) => { if (e?.message !== 'gestoppt') last = String(e?.message || e).slice(0, 300); throw e; };
const work = (job, args, move) => { mark(true); return call(job, args, move).finally(() => mark(false)); };
export const synth = (text, v = 'M1', speed = 1) => wake('voice').then(() => work('say', { text, v, speed })).catch(note);
export const listen = (pcm) => wake('ear').then(() => work('listen', { pcm }, [pcm.buffer])).catch(note);
export async function test(kit) { // Kurzer Selbsttest, gibt Sekunden und Speichergrenze zurück
  last = ''; const t = performance.now();
  try { if (kit === 'voice') await synth('Bună, eu sunt Mihai.'); else await listen(new Float32Array(16000)); return { ok: true, sec: ((performance.now() - t) / 1000).toFixed(1), mb: await call('info') }; } catch (e) { return { ok: false, why: last || String(e?.message || e) }; }
}
