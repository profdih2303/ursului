// Nimmt alle festen Texte mit Supertonic 3 auf und packt sie nach public/voice.
// Aufruf: node scripts/voice.mjs <rohdaten> [list | 0/3 | pack]. 0/3 = erstes von drei parallelen Dritteln, pack = nur zusammenpacken. Braucht onnxruntime-node aus <rohdaten>/js und ffmpeg (FFMPEG=...).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { eventsOf, talkLines, talkOf } from '../src/content/talk.js';
import { MORE_CALLS } from '../src/content/more-calls.js';
import { LESSONS, clean, plain, spoken } from '../src/engine.js';
import { ACCENT, SCENARIOS, TEXTS } from '../src/content.js';
import { VOCAB } from '../src/content/words.js';
import { NATIVE } from '../src/content/native.js';
import { CALLS, FIGHTS, HARD_ROLES, MORE_ROLES, callLines } from '../src/content/calls.js';
import { CURSE_ALL } from '../src/content/curse.js';
import { EGGS, MIHAI } from '../src/content/mihai.js';
import { chunks, makeEar, makeVoice, speakable } from '../src/speech/core.js';

const RAW = path.resolve(process.argv[2]);
const jobs = new Map(); // text|stimme -> paket
const add = (pack, text, ...voices) => voices.forEach((v) => { const k = `${text}|${v}`; if (!jobs.has(k)) jobs.set(k, pack); });
let alt = 0; const one = () => (alt++ % 2 ? 'F5' : 'M1');
for (const l of LESSONS) {
  l.s.forEach((s) => add(l.unit.id, s[0], 'M1', 'F5'));
  l.x.forEach((x) => {
    const ro = spoken(x); if (!ro) return;
    add(l.unit.id, ro, one());
  });
}
for (const [u, list] of Object.entries(VOCAB)) list.forEach((w) => { const v = one(); add(u, w.ro, v); if (w.pl) add(u, w.pl, v); });
ACCENT.filter((a) => !a.dialect).forEach((a) => a.items.forEach((i) => add('accent', i[0], 'M1', 'F5')));
NATIVE.forEach((n) => { n.say.forEach((i) => add('accent', i[0], 'M1', 'F5')); n.pairs.forEach((p) => [p[0], p[2]].forEach((w) => add('pairs', w, 'M1', 'F5', 'M3', 'F2'))); });
CALLS.forEach((c) => { callLines(c).forEach((t) => add(`call-${c.id}`, t, c.v)); c.steps.forEach((s) => s.help.forEach((h) => add(`call-${c.id}`, h[0], c.v === 'M1' ? 'F5' : 'M1'))); });
[...SCENARIOS, ...MORE_ROLES].forEach((s) => add('roles', s.open, one())); const late = () => [...FIGHTS, ...HARD_ROLES].forEach((s) => add('roles', s.open, /^o\s/.test(s.role) ? 'F5' : 'M1'));
CURSE_ALL.forEach((c) => add('curse', c[0], 'M1'));
[...MIHAI, ...Object.values(EGGS).flat()].forEach((m) => add('mihai', m[0], 'M3'));
TEXTS.forEach((t, i) => chunks(speakable(t.body)).forEach((c) => add(`text-${t.id}`, c, i % 2 ? 'F5' : 'M1')));
const common = JSON.parse(fs.readFileSync('scripts/voice-words.json', 'utf8')); // eingefroren, die Reihenfolge bestimmt die Stimme
common.forEach((w, i) => { if (![...'MF'].some((x) => jobs.has(`${w}|${x}1`) || jobs.has(`${w}|${x}5`))) add(`lex-${Math.floor(i / 300)}`, w, one()); });
late();
const other = (c) => (c.v === 'M1' ? 'F5' : 'M1');
CALLS.forEach((c) => { talkLines(c).forEach((t) => add('talk', t, c.v)); [...eventsOf(c), ...(talkOf(c).steps || [])].forEach((s) => s.help.forEach((h) => add('talk', h[0], other(c)))); });
// Neue Gespräche am Schluss, damit die Stimmen der älteren Texte gleich bleiben
MORE_CALLS.forEach((c) => { if (c.fight) { const t = talkOf(c); talkLines({ ...c, events: [] }).forEach((x) => add('talk', x, c.v)); t.steps.forEach((s) => s.help.forEach((h) => add('talk', h[0], other(c)))); } });
MORE_CALLS.forEach((c) => { [...callLines(c), ...talkLines(c)].forEach((t) => add(`call-${c.id}`, t, c.v)); [...c.steps, ...eventsOf(c)].forEach((s) => s.help.forEach((h) => add(`call-${c.id}`, h[0], other(c)))); });
console.log('Clips', jobs.size, 'Pakete', new Set(jobs.values()).size);
if (process.argv[3] === 'list') process.exit(0);

const req = createRequire(path.join(RAW, 'js/x.js')); const node = req('onnxruntime-node');
const opt = { intraOpNumThreads: 5, graphOptimizationLevel: 'all' };
const ort = { Tensor: node.Tensor, InferenceSession: { create: (b) => node.InferenceSession.create(b, opt) } };
const read = (f) => new Uint8Array(fs.readFileSync(path.join(RAW, f)));
const voice = await makeVoice(ort, async (n) => read(/^[MF]\d/.test(n) ? `st/voice_styles/${n}` : `st/onnx/${n}`));
const ear = await makeEar(ort, async (n) => read(n === 'decoder.onnx' ? 'asr/onnx/decoder_model_merged_quantized.onnx' : `asr2/${n}`));
const down = (x, rate) => { const r = rate / 16000; const o = new Float32Array(Math.floor(x.length / r)); for (let i = 0; i < o.length; i++) { const a = Math.floor(i * r); const b = Math.min(x.length, Math.floor((i + 1) * r)); let s = 0; for (let k = a; k < b; k++) s += x[k]; o[i] = s / (b - a); } return o; };
const norm = (s) => clean(s).replace(/[-'…–]/g, ' ').replace(/[îâ]/g, 'â').replace(/\s+/g, ' ').trim();
const lev = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
const trim = (x, rate) => { const lim = 0.012; let a = 0; let b = x.length - 1; while (a < b && Math.abs(x[a]) < lim) a++; while (b > a && Math.abs(x[b]) < lim) b--; return x.slice(Math.max(0, a - rate * 0.05), Math.min(x.length, b + rate * 0.12)); };
const OUT = path.join(RAW, 'clips'); fs.mkdirSync(OUT, { recursive: true });
const id = (k) => createHash('sha1').update(k).digest('hex').slice(0, 16);
const wav = (x, rate) => { let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v)); const g = 0.85 / Math.max(peak, 0.1); const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40); x.forEach((v, i) => b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * g * 32767))), 44 + i * 2)); return b; };
let n = 0; const t0 = Date.now(); const [part, of] = /^\d\/\d$/.test(process.argv[3]) ? process.argv[3].split('/').map(Number) : [0, 1];
for (const [k, pack] of jobs) {
  n++; const f = path.join(OUT, id(k));
  if (process.argv[3] === 'pack' || n % of !== part) continue;
  if (fs.existsSync(`${f}.json`)) continue;
  const cut = k.lastIndexOf('|'); const text = k.slice(0, cut); const v = k.slice(cut + 1); const say = speakable(text); const want = norm(say);
  let best = null; const tries = pack === 'pairs' ? 5 : 3;
  for (let i = 0; i < tries && !(best && best.err <= (pack === 'pairs' ? 0 : 0.06)); i++) {
    const x = trim(await voice.say(say, v, { steps: 10, speed: i === 2 ? 0.9 : 1 }), voice.rate);
    const got = norm((await ear.listen(down(x, voice.rate), { ctx: 10 })).text); let err = lev(want, got) / want.length;
    if (pack !== 'pairs' && plain(got) === plain(want)) err = 0;
    if (!best || err < best.err) best = { x, err, got };
  }
  const r = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-f', 'wav', '-i', '-', '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', `${f}.mp3`], { input: wav(best.x, voice.rate) });
  if (r.status) throw new Error(String(r.stderr || r.error));
  fs.writeFileSync(`${f}.json`, JSON.stringify({ text, v, pack, err: +best.err.toFixed(2), got: best.got }));
  if (n % 100 === 0) console.log(n, '/', jobs.size, Math.round((Date.now() - t0) / 1000), 's');
}
if (of > 1) { console.log('Teil fertig', part); process.exit(0); }
// Pakete bauen
const DIR = 'public/voice'; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
const miss = {}; const index = {}; const packs = {}; const weak = [];
for (const [k, pack] of jobs) {
  const f = path.join(OUT, id(k)); if (!fs.existsSync(`${f}.json`)) { miss[pack] = (miss[pack] || 0) + 1; continue; } const m = JSON.parse(fs.readFileSync(`${f}.json`, 'utf8'));
  const limit = pack === 'pairs' ? 0 : norm(m.text).length < 8 ? 0.5 : 0.34;
  if (m.err > 0.2) weak.push(`${m.err} ${pack} ${m.v} ${m.text} => ${m.got}`);
  if (m.err > limit) continue;
  const mp3 = fs.readFileSync(`${f}.mp3`); packs[pack] ||= { parts: [], size: 0 }; const p = packs[pack];
  (index[m.text] ||= []).push([pack, p.size, mp3.length, m.v]); p.parts.push(mp3); p.size += mp3.length;
}
for (const [p, d] of Object.entries(packs)) fs.writeFileSync(`${DIR}/${p}.bin`, Buffer.concat(d.parts));
const info = Object.fromEntries(Object.entries(packs).map(([p, d]) => [p, [d.size, createHash('sha1').update(Buffer.concat(d.parts)).digest('hex').slice(0, 8)]]));
fs.writeFileSync(`${DIR}/index.json`, JSON.stringify({ packs: info, clips: index }));
fs.writeFileSync(path.join(RAW, 'weak.txt'), weak.sort().reverse().join('\n'));
console.log('fertig', Object.keys(index).length, 'Texte', Math.round(Object.values(packs).reduce((a, p) => a + p.size, 0) / 1e6), 'MB, unsicher', weak.length);
if (Object.keys(miss).length) console.log('fehlt noch', miss);
process.exit(0);
