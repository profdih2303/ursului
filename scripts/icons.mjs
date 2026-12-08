// Erzeugt die App-Icons aus dem Bärenkopf. Vorher: npm i --no-save @resvg/resvg-js
import fs from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { Resvg } from '@resvg/resvg-js';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { default: Bear } = await vite.ssrLoadModule('/src/Bear.jsx');
const rest = renderToStaticMarkup(React.createElement(Bear)).split('<g class="bear-head">')[1];
let depth = 1; let end = 0;
for (const m of rest.matchAll(/<(\/?)g\b[^>]*>/g)) { depth += m[1] ? -1 : 1; if (!depth) { end = m.index; break; } }
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f3c05f"/><g transform="translate(24 46) scale(.76)">${rest.slice(0, end)}</g></svg>`;
for (const s of [180, 192, 512]) fs.writeFileSync(`public/icon-${s}.png`, new Resvg(svg, { fitTo: { mode: 'width', value: s } }).render().asPng());
await vite.close();
