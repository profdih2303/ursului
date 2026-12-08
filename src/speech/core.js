// Stimme (Supertonic 3) und Spracherkennung (whisper-ro). Rechnet nur lokal, hier gibt es keine Netzaufrufe.

/* ---------- Stimme ---------- */
const NUM = ['zero', 'unu', 'doi', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă', 'zece', 'unsprezece', 'doisprezece', 'treisprezece', 'paisprezece', 'cincisprezece', 'șaisprezece', 'șaptesprezece', 'optsprezece', 'nouăsprezece'];
const TENS = ['', '', 'douăzeci', 'treizeci', 'patruzeci', 'cincizeci', 'șaizeci', 'șaptezeci', 'optzeci', 'nouăzeci'];
const of = (n) => (n % 100 >= 20 || (n % 100 === 0 && n > 0) ? ' de ' : ' ');
export function numberRo(n, fem = false) {
  if (n < 20) return fem && n === 1 ? 'una' : fem && n === 2 ? 'două' : fem && n === 12 ? 'douăsprezece' : NUM[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` și ${numberRo(n % 10, fem)}` : '');
  const big = (u, one, many) => { const a = Math.floor(n / u); const r = n % u; return (a === 1 ? one : `${numberRo(a, true)}${u > 100 ? of(a) : ' '}${many}`) + (r ? ` ${numberRo(r, fem)}` : ''); };
  if (n < 1000) return big(100, 'o sută', 'sute');
  if (n < 1e6) return big(1000, 'o mie', 'mii');
  if (n < 1e9) return big(1e6, 'un milion', 'milioane');
  return String(n).split('').map((d) => NUM[d]).join(' ');
}
const SHORT = [[/\bdl\.?(?= )/gi, 'domnul'], [/\bdna\.?(?= )/gi, 'doamna'], [/\bnr\. ?/gi, 'numărul '], [/\bstr\. ?/gi, 'strada '], [/\betc\./gi, 'et cetera.'], [/\bî\.(?:Hr|e\.n)\./gi, 'înainte de Hristos'], [/\bd\.(?:Hr|e\.n)\./gi, 'după Hristos'], [/\bsec\. ?/gi, 'secolul '], [/\bkm²|\bkm2/g, 'kilometri pătrați'], [/\bkm\b/g, 'kilometri'], [/\bkg\b/g, 'kilograme'], [/%/g, ' la sută'], [/&/g, ' și ']];
export function speakable(text) {
  let t = text.normalize('NFC').replace(/ş/g, 'ș').replace(/ţ/g, 'ț').replace(/Ş/g, 'Ș').replace(/Ţ/g, 'Ț').replace(/[«»„”“"()[\]]/g, ' ').replace(/[’`´]/g, "'").replace(/…/g, '.').replace(/[–—]/g, ', ');
  for (const [a, b] of SHORT) t = t.replace(a, b);
  return t.replace(/(\d)[. ](?=\d{3}\b)/g, '$1').replace(/(\d+),(\d+)/g, (_, a, b) => `${numberRo(+a)} virgulă ${numberRo(+b)}`).replace(/\d+/g, (d) => (d.length > 9 ? d : numberRo(+d))).replace(/\s+([,.!?;:])/g, '$1').replace(/,\s*,/g, ',').replace(/\s+/g, ' ').trim();
}
export function chunks(text, max = 160) {
  const out = [];
  for (const s of text.match(/[^.!?]+[.!?]*/g) || []) {
    let rest = s.trim();
    while (rest.length > max) { let cut = rest.lastIndexOf(', ', max); if (cut < 40) cut = rest.lastIndexOf(' ', max); if (cut < 1) cut = max; out.push(rest.slice(0, cut + 1).trim()); rest = rest.slice(cut + 1).trim(); }
    if (/[\p{L}\d]/u.test(rest)) { if (out.length && out.at(-1).length + rest.length < 40) out[out.length - 1] += ` ${rest}`; else out.push(rest); }
  }
  return out;
}

export async function makeVoice(ort, load) { // load(name) -> Uint8Array
  const json = async (n) => JSON.parse(new TextDecoder().decode(await load(n)));
  const cfg = await json('tts.json'); const idx = await json('unicode_indexer.json'); const styles = {};
  const F = (a, d) => new ort.Tensor('float32', a instanceof Float32Array ? a : Float32Array.from(a), d);
  const s = {};
  for (const m of ['duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder']) s[m] = await ort.InferenceSession.create(await load(`${m}.onnx`), { executionProviders: ['wasm'] });
  const rate = cfg.ae.sample_rate; const size = cfg.ae.base_chunk_size * cfg.ttl.chunk_compress_factor; const dim = cfg.ttl.latent_dim * cfg.ttl.chunk_compress_factor;
  return {
    rate,
    async say(text, voice = 'M1', { steps = 5, speed = 1 } = {}) {
      if (!styles[voice]) { const j = await json(`${voice}.json`); styles[voice] = [j.style_ttl, j.style_dp].map((x) => F(x.data.flat(9), x.dims)); }
      const [ttl, dp] = styles[voice];
      const t = `<ro>${text.normalize('NFKD')}${/[.!?;:,']$/.test(text) ? '' : '.'}</ro>`;
      const ids = new ort.Tensor('int64', BigInt64Array.from(Array.from({ length: t.length }, (_, i) => BigInt(idx[t.charCodeAt(i)] ?? -1))), [1, t.length]);
      const tm = F(new Float32Array(t.length).fill(1), [1, 1, t.length]);
      const dur = (await s.duration_predictor.run({ text_ids: ids, style_dp: dp, text_mask: tm })).duration.data[0] / speed;
      const emb = (await s.text_encoder.run({ text_ids: ids, style_ttl: ttl, text_mask: tm })).text_emb;
      const n = Math.floor(dur * rate); const len = Math.ceil(n / size);
      let x = F(Float32Array.from({ length: dim * len }, () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(2 * Math.PI * Math.random())), [1, dim, len]);
      const lm = F(new Float32Array(len).fill(1), [1, 1, len]);
      for (let i = 0; i < steps; i++) x = (await s.vector_estimator.run({ noisy_latent: x, text_emb: emb, style_ttl: ttl, latent_mask: lm, text_mask: tm, current_step: F([i], [1]), total_step: F([steps], [1]) })).denoised_latent;
      return new Float32Array((await s.vocoder.run({ latent: x })).wav_tts.data.subarray(0, n));
    },
    async free() { for (const k of Object.keys(s)) await s[k].release(); },
  };
}

/* ---------- Spracherkennung ---------- */
const N = 400; const HOP = 160; const BINS = 201;
const COS = new Float32Array(N).map((_, i) => Math.cos(2 * Math.PI * i / N)); const SIN = new Float32Array(N).map((_, i) => Math.sin(2 * Math.PI * i / N));
const HANN = new Float32Array(N).map((_, i) => 0.5 - 0.5 * COS[i]);
const FILTERS = (() => { // Slaney-Mel wie in Whisper
  const mel = (f) => (f < 1000 ? f * 3 / 200 : 15 + Math.log(f / 1000) * 27 / Math.log(6.4)); const hz = (m) => (m < 15 ? m * 200 / 3 : 1000 * Math.exp((m - 15) * Math.log(6.4) / 27));
  const p = Array.from({ length: 82 }, (_, i) => hz(i * mel(8000) / 81));
  return Array.from({ length: 80 }, (_, m) => Float32Array.from({ length: BINS }, (_, k) => { const f = k * 40; return Math.max(0, Math.min((f - p[m]) / (p[m + 1] - p[m]), (p[m + 2] - f) / (p[m + 2] - p[m + 1]))) * 2 / (p[m + 2] - p[m]); }));
})();
export function logMel(pcm, frames) {
  const out = new Float32Array(80 * frames); const buf = new Float32Array(N); const pow = new Float32Array(BINS); let max = -10;
  const at = (i) => { const j = i < 0 ? -i : i; return pcm[j] || 0; };
  for (let t = 0; t < frames; t++) {
    const off = t * HOP - N / 2;
    if (off >= pcm.length) pow.fill(0);
    else {
      for (let i = 0; i < N; i++) buf[i] = at(off + i) * HANN[i];
      for (let k = 0; k < BINS; k++) { let re = 0; let im = 0; let j = 0; for (let i = 0; i < N; i++) { re += buf[i] * COS[j]; im -= buf[i] * SIN[j]; j += k; if (j >= N) j -= N; } pow[k] = re * re + im * im; }
    }
    for (let m = 0; m < 80; m++) { let v = 0; const f = FILTERS[m]; for (let k = 0; k < BINS; k++) v += f[k] * pow[k]; v = Math.log10(Math.max(v, 1e-10)); out[m * frames + t] = v; if (v > max) max = v; }
  }
  for (let i = 0; i < out.length; i++) out[i] = (Math.max(out[i], max - 8) + 4) / 4;
  return out;
}
const BYTES = (() => { const m = {}; let n = 0; for (let b = 0; b < 256; b++) { const ok = (b > 32 && b < 127) || (b > 160 && b !== 173); m[String.fromCharCode(ok ? b : 256 + n++)] = b; } return m; })();

export async function makeEar(ort, load) {
  const json = async (n) => JSON.parse(new TextDecoder().decode(await load(n)));
  const vocab = await json('vocab.json'); const suppress = await json('suppress.json');
  const opt = { executionProviders: ['wasm'] };
  const enc = await ort.InferenceSession.create(await load('encoder.onnx'), opt); const dec = await ort.InferenceSession.create(await load('decoder.onnx'), opt);
  const EOT = 50257; const START = [50258, 50284, 50359, 50363]; // start, ro, transcribe, ohne Zeitmarken
  const step = async (ids, hidden, past) => {
    const feed = { input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), encoder_hidden_states: hidden, use_cache_branch: new ort.Tensor('bool', [!!past], [1]) };
    for (let i = 0; i < 12; i++) for (const w of ['decoder', 'encoder']) for (const k of ['key', 'value']) { const n = `${i}.${w}.${k}`; feed[`past_key_values.${n}`] = past ? past[n] : new ort.Tensor('float32', new Float32Array(0), [1, 12, 0, 64]); }
    const out = await dec.run(feed); const next = {};
    for (let i = 0; i < 12; i++) for (const w of ['decoder', 'encoder']) for (const k of ['key', 'value']) { const n = `${i}.${w}.${k}`; next[n] = w === 'encoder' && past ? past[n] : out[`present.${n}`]; }
    return [out.logits, next];
  };
  return {
    // pcm: 16 kHz mono. ctx: wie viele Sekunden das Modell mindestens anschaut
    async listen(pcm, { ctx = 10, maxTokens = 90 } = {}) {
      const sec = Math.min(30, Math.max(ctx, Math.ceil(pcm.length / 16000) + 1)); const frames = sec * 100;
      const hidden = (await enc.run({ input_features: new ort.Tensor('float32', logMel(pcm, frames), [1, 80, frames]) })).last_hidden_state;
      let ids = START; let past = null; const out = []; let logp = 0;
      while (out.length < maxTokens) {
        let logits; [logits, past] = await step(ids, hidden, past);
        const V = logits.dims[2]; const row = logits.data.subarray(logits.data.length - V);
        for (const i of suppress) row[i] = -Infinity;
        if (!out.length) { row[220] = -Infinity; row[EOT] = -Infinity; }
        let best = 0; for (let i = 1; i <= EOT; i++) if (row[i] > row[best]) best = i;
        let sum = 0; for (let i = 0; i < V; i++) sum += Math.exp(row[i] - row[best]);
        logp -= Math.log(sum);
        if (best === EOT) break;
        out.push(best); ids = [best];
        const l = out.length; if (l > 12 && [1, 2, 3, 4].some((k) => { for (let i = 0; i < k * 3; i++) if (out[l - 1 - i] !== out[l - 1 - i - k]) return false; return true; })) break; // Endlosschleife
      }
      const text = new TextDecoder().decode(Uint8Array.from([...out.map((i) => vocab[i]).join('')].map((c) => BYTES[c]))).trim();
      return { text, sure: Math.exp(logp / (out.length + 1)) };
    },
    async free() { await enc.release(); await dec.release(); },
  };
}
