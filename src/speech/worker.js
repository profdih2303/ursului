// Rechnet Stimme und Spracherkennung in einem eigenen Thread. Bekommt alle Dateien vom Hauptthread, macht selber keine Netzaufrufe.
import * as ort from 'onnxruntime-web/wasm';
import { makeEar, makeVoice } from './core.js';

// onnxruntime verlangt immer 4 GB geteilten Speicher als Obergrenze. Safari auf dem iPhone reserviert das sofort und lehnt ab.
// Wir brauchen viel weniger: erst 1 GB versuchen, dann schrittweise kleiner.
const Memory = WebAssembly.Memory; let cap = 0;
WebAssembly.Memory = function (d) {
  if (!d?.shared || d.maximum < 16384) return new Memory(d);
  let err; for (const maximum of [16384, 12288, 10240, 8192, 6144]) { try { const m = new Memory({ ...d, maximum }); cap = maximum / 16; return m; } catch (e) { err = e; } }
  throw err;
};
WebAssembly.Memory.prototype = Memory.prototype;

ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error';
let voice; let ear;
const wait = {}; let id = 0;
const load = (kit) => (name) => new Promise((ok, no) => { const n = ++id; wait[n] = [ok, no]; postMessage({ need: name, kit, n }); });
const jobs = {
  async init({ wasm }) { ort.env.wasm.wasmBinary = wasm; },
  async voice() { voice ||= await makeVoice(ort, load('voice')); return voice.rate; },
  async ear() { ear ||= await makeEar(ort, load('ear')); return true; },
  async info() { return cap; },
  async say({ text, v, speed }) { const x = await voice.say(text, /^F/.test(v) ? 'F5' : 'M1', { steps: 5, speed }); return { x, rate: voice.rate }; },
  async listen({ pcm }) { return ear.listen(pcm, { ctx: 10 }); },
  async free({ what }) { if (what === 'voice') { await voice?.free(); voice = null; } else { await ear?.free(); ear = null; } },
};
let queue = Promise.resolve();
onmessage = ({ data }) => {
  if (data.got) { const w = wait[data.got]; delete wait[data.got]; if (data.error) w[1](new Error(data.error)); else w[0](new Uint8Array(data.buf)); return; }
  queue = queue.then(async () => {
    try { const out = await jobs[data.do](data); postMessage({ id: data.id, out }, out?.x ? [out.x.buffer] : []); } catch (e) { postMessage({ id: data.id, error: String(e?.message || e) }); }
  });
};
