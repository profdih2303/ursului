import { useSyncExternalStore } from 'react';
import { clips, get } from './store.js';
import * as V from './voice.js';
import { chunks, speakable } from './speech/core.js';

let ctx;
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
// iOS lässt resume() manchmal für immer hängen, wenn der Ton unterbrochen wurde
const resume = async () => {
  const c = ac(); rest(3000); if (c.state === 'running') return;
  await Promise.race([c.resume().catch(() => {}), new Promise((ok) => setTimeout(ok, 1200))]);
  if (c.state !== 'running' && c === ctx && !document.hidden) { ctx = null; primed = false; c.close().catch(() => {}); } // klemmt: beim nächsten Tippen frisch anfangen
};
// Ist nichts zu hören, gibt die App den Ton ganz frei. Sonst hält iOS sie für den Musikspieler und andere Apps bleiben stumm.
let primed = false; let until = 0; let nap;
const rest = (ms) => { until = Math.max(until, Date.now() + ms); clearTimeout(nap); nap = setTimeout(() => { if (inCall || recording || state.id !== null) rest(2000); else release(); }, until - Date.now()); };
const release = () => { if (ctx?.state === 'running') ctx.suspend().catch(() => {}); session('ambient'); };
const visible = () => (document.hidden ? new Promise((ok) => { const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); ok(); } }; document.addEventListener('visibilitychange', f); }) : Promise.resolve());
let drop = null;
document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); drop?.(); until = 0; clearTimeout(nap); release(); } });
let mode = ''; let inCall = false; let recording = false;
const session = (type) => { if (type === mode) return; try { if (navigator.audioSession) { navigator.audioSession.type = type; mode = type; } } catch { /* nur Safari */ } };
// Normal mischt sich der Ton unter die Musik. Nur Telefonate übernehmen den Lautsprecher ganz.
const quiet = () => session(document.hidden ? 'ambient' : inCall || get().settings.loud ? 'playback' : 'ambient');
export const calling = () => inCall;
export const callMode = (on) => { inCall = on; if (!recording) quiet(); rest(1500); };

// Die eingebaute Stimme des Geräts spricht nur, wenn man sie in den Einstellungen als Ersatz erlaubt.
let voices = [];
const load = () => { voices = window.speechSynthesis?.getVoices() || []; };
load();
window.speechSynthesis?.addEventListener?.('voiceschanged', load);
const phone = () => (get().settings.phoneVoice ? voices.find((v) => /^ro/i.test(v.lang)) : null);

let spoken = false;
export function unlock() { // iOS erlaubt Ton erst nach dem ersten Tippen
  if (!spoken && phone()) { spoken = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis.speak(u); }
  if (!primed) { primed = true; session(recording ? mode : 'ambient'); ac().resume().catch(() => {}); rest(1500); }
  load();
}

const known = new Set();
export const refreshClips = async () => { try { const k = await clips.keys(); known.clear(); k.forEach((x) => known.add(x)); } catch { /* privates Fenster */ } };
export const hasClip = (t) => known.has(t);
export const clipCount = () => known.size;
export const canPlay = (text, dialect) => hasClip(text) || (!dialect && (V.hasLine(text) || V.canSpeak() || !!phone()));
export const voiceName = (t) => (hasClip(t) ? 'Stimme aus Iași' : V.hasLine(t) || V.canSpeak() ? '' : 'Stimme des Geräts');

/* ---------- Abspielen: immer nur eines, jederzeit stoppbar ---------- */
let current; let token = 0; let state = { id: null, phase: '' }; const subs = new Set();
const set = (s) => { state = s; subs.forEach((f) => f()); };
export const playingId = () => state.id;
export const usePlaying = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
export const decode = (buf) => ac().decodeAudioData(buf.slice(0));
export function stop() { token++; try { current?.stop(); } catch { /* schon fertig */ } current = null; window.speechSynthesis?.cancel(); if (state.id !== null) set({ id: null, phase: '' }); }

// Langsamer ohne tiefere Stimme: kurze Stücke überlappen und passend aneinanderlegen
function stretch(b, rate) {
  const x = b.getChannelData(0); const sr = b.sampleRate; const W = Math.round(sr * 0.04); const H = W >> 1; const S = Math.round(sr * 0.01); const n = Math.floor(x.length / rate);
  const out = ac().createBuffer(1, n + W, sr); const y = out.getChannelData(0); let prev = 0;
  for (let o = 0; o < n; o += H) {
    const aim = Math.round(o * rate); let best = aim;
    if (o) { let top = -Infinity; for (let d = -S; d <= S; d += 4) { const a = aim + d; if (a < 0) continue; let c = 0; for (let i = 0; i < H; i += 6) c += (x[a + i] || 0) * (x[prev + H + i] || 0); if (c > top) { top = c; best = a; } } }
    for (let i = 0; i < W; i++) y[o + i] += (x[best + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / W));
    prev = best;
  }
  return out;
}
const start = (b, rate, my) => new Promise((ok) => {
  if (my !== token) { ok(); return; }
  const s = ac().createBufferSource(); s.buffer = rate < 0.97 ? stretch(b, rate) : b; s.connect(ac().destination); s.onended = ok; setTimeout(ok, s.buffer.duration * 1000 + 2500); rest(s.buffer.duration * 1000 + 1500); s.start(); current = s;
});
export async function playBuffer(b, rate = 1, id = 'buffer') {
  stop(); const my = token; await visible(); if (my !== token) return; set({ id, phase: 'on' }); quiet(); await resume();
  await start(b, rate, my); if (my === token) set({ id: null, phase: '' });
}
const toBuffer = ({ x, rate }) => { const b = ac().createBuffer(1, x.length, rate); let peak = 0.1; for (const v of x) peak = Math.max(peak, Math.abs(v)); const g = 0.85 / peak; const d = b.getChannelData(0); for (let i = 0; i < x.length; i++) d[i] = x[i] * g; return b; };
const fixed = async (t, v) => decode(await V.line(t, v));

// Gibt true zurück, wenn bis zum Ende gesprochen wurde
export async function say(text, { rate = 1, dialect = false, voice, live = false, id = text } = {}) {
  stop(); const my = token; await visible(); if (my !== token) return false; set({ id, phase: 'wait' }); quiet();
  const on = () => { if (my === token && state.phase !== 'on') set({ id, phase: 'on' }); };
  let ok = false;
  try {
    await resume();
    if (!live && hasClip(text) && !voice) { const c = await clips.get(text); const b = await decode(c.buf); on(); await start(b, rate, my); ok = true; } else if (!live && !dialect && V.hasLine(text)) { const b = await fixed(text, voice); on(); await start(b, rate, my); ok = true; } else if (!dialect) {
      const list = chunks(speakable(text)); const v = voice || (text.length % 2 ? 'M1' : 'F5');
      if (list.every(V.hasLine)) { for (const c of list) { if (my !== token) break; const b = await fixed(c); on(); await start(b, rate, my); } ok = true; } else if (V.canSpeak()) {
        const make = (c) => { const p = V.synth(c, v).then(toBuffer); p.catch(() => {}); return p; };
        let next = make(list[0]);
        for (let i = 0; i < list.length && my === token; i++) { const b = await next; if (my !== token) break; next = list[i + 1] && make(list[i + 1]); on(); await start(b, rate, my); }
        ok = true;
      } else if (phone()) { on(); await new Promise((done) => { const u = new SpeechSynthesisUtterance(text); u.voice = phone(); u.lang = u.voice.lang; u.rate = rate * 0.95; u.onend = u.onerror = done; window.speechSynthesis.speak(u); }); ok = true; }
    }
  } catch (e) { if (my === token) { set({ id, phase: 'fail' }); setTimeout(() => { if (my === token && state.phase === 'fail') set({ id: null, phase: '' }); }, 3500); } return false; }
  if (my !== token) return false;
  set({ id: null, phase: '' });
  return ok;
}

/* ---------- Aufnehmen: bleibt auf dem Gerät ---------- */
export async function record({ onLevel } = {}) {
  stop(); await visible(); recording = true; session('play-and-record');
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { recording = false; quiet(); throw e; }
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  const parts = []; let timer; let src;
  if (onLevel) { await resume(); src = ac().createMediaStreamSource(stream); const an = ac().createAnalyser(); an.fftSize = 1024; src.connect(an); const d = new Float32Array(1024); timer = setInterval(() => { an.getFloatTimeDomainData(d); let s = 0; for (const v of d) s += v * v; onLevel(Math.sqrt(s / 1024)); }, 60); }
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const done = new Promise((ok) => { rec.onstop = async () => { drop = null; clearInterval(timer); src?.disconnect(); stream.getTracks().forEach((t) => t.stop()); recording = false; quiet(); rest(1500); ok({ buf: await new Blob(parts).arrayBuffer(), type: rec.mimeType }); }; });
  rec.start(); drop = () => { if (rec.state !== 'inactive') rec.stop(); };
  if (document.hidden) drop();
  return { stop: () => { if (rec.state !== 'inactive') rec.stop(); return done; } };
}
export async function pcm16(buf) { // 16 kHz mono für die Spracherkennung
  const b = await decode(buf); const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(b.duration * 16000)), 16000);
  const s = off.createBufferSource(); s.buffer = b; s.connect(off.destination); s.start();
  return new Float32Array((await off.startRendering()).getChannelData(0));
}
// Tonhöhe alle 20 ms in Halbtönen um die eigene Mitte, null = stimmlos
export async function pitch(buf) {
  const x = await pcm16(buf); const out = []; const W = 640;
  for (let t = 0; t + W * 2 < x.length; t += 320) {
    let e = 0; for (let i = 0; i < W; i++) e += x[t + i] ** 2;
    if (Math.sqrt(e / W) < 0.015) { out.push(null); continue; }
    let best = 0; let lag = 0; for (let l = 40; l <= 228; l++) { let c = 0; let f = 0; for (let i = 0; i < W; i += 2) { c += x[t + i] * x[t + i + l]; f += x[t + i + l] ** 2; } const r = (2 * c) / (e + 2 * f + 1e-9) * 1; if (r > best * 1.03) { best = r; lag = l; } }
    out.push(best > 0.55 && lag ? 12 * Math.log2(16000 / lag / 100) : null);
  }
  const v = out.filter((p) => p !== null).sort((a, b) => a - b); if (v.length < 5) return [];
  const mid = v[v.length >> 1]; const a = out.findIndex((p) => p !== null); const b = out.findLastIndex((p) => p !== null);
  return out.slice(a, b + 1).map((p) => (p === null || Math.abs(p - mid) > 10 ? null : p - mid));
}
export const lineBuffer = async (text) => { if (hasClip(text)) return (await clips.get(text)).buf; return V.hasLine(text) ? V.line(text) : null; };

const TONES = { ok: [[660, 0], [990, 0.09]], bad: [[220, 0], [165, 0.14]], win: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]], tap: [[520, 0]], honey: [[880, 0], [1175, 0.07], [1568, 0.14]], chest: [[392, 0], [523, 0.09], [659, 0.18], [784, 0.27], [1047, 0.36], [1319, 0.48]], bell: [[1319, 0], [1319, 0.22]], ring: [[440, 0], [480, 0.03], [440, 0.3], [480, 0.33]] };
export function sfx(name) {
  if (!get().settings.sound) return;
  try {
    if (document.hidden) return;
    if (!recording) quiet();
    const c = ac(); if (c.state !== 'running') c.resume().catch(() => {}); rest(2200); // angehalten steht die Uhr still, die Töne starten also erst danach
    for (const [f, t] of TONES[name]) {
      const o = c.createOscillator(); const g = c.createGain(); const at = c.currentTime + t;
      o.type = name === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(name === 'tap' ? 0.04 : 0.16, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
      o.connect(g).connect(c.destination); o.start(at); o.stop(at + 0.25);
    }
  } catch { /* Ton ist nie wichtig genug für einen Absturz */ }
}
