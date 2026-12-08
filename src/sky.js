// Himmel nach dem echten Sonnenstand über Zürich, ohne Internet gerechnet
const LAT = 47.37; const LON = 8.54; const R = Math.PI / 180;

// Höhe in Grad, dazu die Stelle im Bild. Genauigkeit etwa ein halbes Grad, das reicht für Farben.
export function sunAt(date) {
  const d = date / 864e5 - 10957.5; // Tage seit 1.1.2000, 12 Uhr UTC
  const g = (357.529 + 0.98560028 * d) * R; const l = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R; const e = 23.439 * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)); const dec = Math.asin(Math.sin(e) * Math.sin(l));
  const ha = Math.atan2(Math.sin((280.46061837 + 360.98564737 * d + LON) * R - ra), Math.cos((280.46061837 + 360.98564737 * d + LON) * R - ra));
  const alt = Math.asin(Math.sin(LAT * R) * Math.sin(dec) + Math.cos(LAT * R) * Math.cos(dec) * Math.cos(ha)) / R;
  const half = Math.acos(Math.max(-1, Math.min(1, -Math.tan(LAT * R) * Math.tan(dec)))); // halber Tagbogen: links auf, rechts unter
  const part = Math.max(-1.15, Math.min(1.15, ha / half));
  return { alt, x: 196 + part * 150, y: alt > 0 ? 60 - Math.min(1, alt / 40) * 92 : 60 - alt * 9 };
}

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const x = rgb(a); const y = rgb(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
// Stützpunkte nach Sonnenhöhe: Nacht, Dämmerung, Sonne am Horizont, Tag
const AT = [-12, -4, 1, 10];
const TONES = {
  top: ['#0d1017', '#232a4a', '#4a6a9c', '#3f8fd0'], low: ['#1b1e28', '#a4586a', '#f2a56b', '#b9dcf0'],
  wall: ['#2d2e35', '#4b4350', '#a08368', '#cdb793'], roof: ['#3b3d46', '#4d4654', '#6f5d57', '#7b6a60'], edge: ['#17181c', '#2b2630', '#54453c', '#6a5848'],
  ground: ['#17181b', '#29272e', '#55504f', '#85837f'], wire: ['#4a4b52', '#57535d', '#4a4747', '#4c4e52'], cloud: ['#3a3d49', '#c98a8a', '#ffe1c4', '#ffffff'],
};
export function sky(alt) {
  const i = alt <= AT[0] ? 0 : alt >= AT[3] ? 2 : AT.findLastIndex((a) => alt >= a); const t = Math.max(0, Math.min(1, (alt - AT[i]) / (AT[i + 1] - AT[i])));
  const out = Object.fromEntries(Object.entries(TONES).map(([k, v]) => [k, mix(v[i], v[i + 1], t)]));
  return { ...out, light: Math.max(0, Math.min(1, (alt + 8) / 14)), stars: Math.max(0, Math.min(1, (-4 - alt) / 6)) };
}
