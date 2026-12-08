// Legt die Modelle in Stücken unter 45 MB nach public/models. Aufruf: node scripts/models.mjs <rohdaten>
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const RAW = process.argv[2]; const OUT = 'public/models'; const MAX = 45e6;
const r = (f) => path.join(RAW, f);
const KITS = {
  voice: { 'tts.json': r('st/onnx/tts.json'), 'unicode_indexer.json': r('st/onnx/unicode_indexer.json'), ...Object.fromEntries(['M1', 'F5'].map((v) => [`${v}.json`, r(`st/voice_styles/${v}.json`)])), ...Object.fromEntries(['duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder'].map((m) => [`${m}.onnx`, r(`stA/${m}.onnx`)])) },
  ear: { 'vocab.json': r('asr2/vocab.json'), 'suppress.json': r('asr2/suppress.json'), 'encoder.onnx': r('asr2/encoder.onnx'), 'decoder.onnx': r('asr/onnx/decoder_model_merged_quantized.onnx') },
  ort: { 'ort.wasm': 'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm' },
};
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const index = {};
for (const [kit, files] of Object.entries(KITS)) {
  index[kit] = { files: Object.entries(files).map(([name, src]) => {
    const b = fs.readFileSync(src); const parts = [];
    for (let i = 0; i * MAX < b.length; i++) { const p = b.subarray(i * MAX, (i + 1) * MAX); const f = `${kit}-${name}.${i}.bin`; fs.writeFileSync(path.join(OUT, f), p); parts.push([f, createHash('sha1').update(p).digest('hex').slice(0, 8), p.length]); }
    return { name, parts };
  }) };
}
fs.writeFileSync(`${OUT}/index.json`, JSON.stringify(index));
fs.copyFileSync(r('st/LICENSE'), `${OUT}/LICENSE-supertonic.txt`);
fs.writeFileSync(`${OUT}/NOTICE.txt`, `Stimme: Supertonic 3 (Supertone), Modell unter OpenRAIL-M, siehe LICENSE-supertonic.txt. Für diese App verkleinert (int8/fp16), Nutzungseinschränkungen der Lizenz gelten weiter.
Spracherkennung: whisper-ro (readerbench), ONNX von Gntz/whisper-ro-onnx, Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0). Der Encoder wurde für kürzere Eingaben angepasst.
Laufzeit: ONNX Runtime Web (Microsoft), MIT.
`);
for (const k in index) console.log(k, Math.round(index[k].files.flatMap((f) => f.parts).reduce((n, p) => n + p[2], 0) / 1e6), 'MB');
