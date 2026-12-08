import { clips, get } from './store.js';

let ctx;
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* nur Safari */ } };

let voices = [];
const load = () => { voices = window.speechSynthesis?.getVoices() || []; };
load();
window.speechSynthesis?.addEventListener?.('voiceschanged', load);
const roVoice = () => voices.find((v) => /^ro/i.test(v.lang));
export const hasVoice = () => !!roVoice();

let primed = false;
export function unlock() { // iOS erlaubt Ton erst nach dem ersten Tippen
  if (!primed && window.speechSynthesis) { primed = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis.speak(u); }
  session('playback');
  ac().resume?.().catch(() => {});
  load();
}

const known = new Set();
export const refreshClips = async () => { try { const k = await clips.keys(); known.clear(); k.forEach((x) => known.add(x)); } catch { /* privates Fenster */ } };
export const hasClip = (t) => known.has(t);
export const clipCount = () => known.size;
export const canPlay = (text, dialect) => hasClip(text) || (!dialect && hasVoice());

export const decode = (buf) => ac().decodeAudioData(buf.slice(0));
let current;
export function stop() { try { current?.stop(); } catch { /* schon fertig */ } current = null; window.speechSynthesis?.cancel(); }
export async function playBuffer(b, rate = 1) {
  stop(); session('playback'); await ac().resume();
  const s = ac().createBufferSource();
  s.buffer = b; s.playbackRate.value = rate; s.connect(ac().destination); s.start(); current = s;
}
export async function say(text, { rate = 1, dialect = false } = {}) {
  stop();
  if (hasClip(text)) { try { const c = await clips.get(text); await playBuffer(await decode(c.buf), rate); return; } catch { /* dann Computerstimme */ } }
  const voice = roVoice();
  if (dialect || !voice) return;
  session('playback');
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice; u.lang = voice.lang; u.rate = rate * 0.95;
  window.speechSynthesis.speak(u);
}

export async function record() {
  stop(); session('play-and-record');
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { session('playback'); throw e; }
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  const parts = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const done = new Promise((ok) => { rec.onstop = async () => { stream.getTracks().forEach((t) => t.stop()); session('playback'); ok({ buf: await new Blob(parts).arrayBuffer(), type: rec.mimeType }); }; });
  rec.start();
  return { stop: () => { if (rec.state !== 'inactive') rec.stop(); return done; } };
}

const TONES = { ok: [[660, 0], [990, 0.09]], bad: [[220, 0], [165, 0.14]], win: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]], tap: [[520, 0]], honey: [[880, 0], [1175, 0.07], [1568, 0.14]] };
export function sfx(name) {
  if (!get().settings.sound) return;
  try {
    const c = ac();
    for (const [f, t] of TONES[name]) {
      const o = c.createOscillator(); const g = c.createGain(); const at = c.currentTime + t;
      o.type = name === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(name === 'tap' ? 0.04 : 0.16, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
      o.connect(g).connect(c.destination); o.start(at); o.stop(at + 0.25);
    }
  } catch { /* Ton ist nie wichtig genug für einen Absturz */ }
}
