import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

// Schreibt nach dem Build einen Service Worker, der die ganze App fürs Offline-Lernen speichert.
function offline() {
  let out;
  return {
    name: 'offline-sw',
    apply: 'build',
    configResolved(c) { out = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const files = fs.readdirSync(out, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && f.name !== 'sw.js' && !/\.(bin|wasm)$/.test(f.name))
        .map((f) => path.relative(out, path.join(f.parentPath, f.name)).replaceAll('\\', '/'));
      const hash = createHash('sha256');
      files.forEach((f) => hash.update(f).update(fs.readFileSync(path.join(out, f))));
      const tpl = fs.readFileSync(new URL('./src/sw.template.js', import.meta.url), 'utf8');
      hash.update(tpl);
      fs.writeFileSync(path.join(out, 'sw.js'), tpl
        .replace('__VERSION__', hash.digest('hex').slice(0, 10))
        .replace('__FILES__', JSON.stringify(['./', ...files])));
    },
  };
}

export default defineConfig({
  base: './', // relative Pfade: läuft auch unter /repo-name/
  plugins: [react(), offline()],
  worker: { format: 'es' },
  build: { target: 'safari16', chunkSizeWarningLimit: 900 },
  optimizeDeps: { exclude: ['onnxruntime-web'] },
});
