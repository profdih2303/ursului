// Übersetzt Sätze über die offene Übersetzung von Wikimedia (MinT). Geschickt wird nur der angetippte Text, nie Stimme oder Lernstand.
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = (h) => new DOMParser().parseFromString(h, 'text/html').body.textContent;
const post = async (url, body) => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(9000), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(`http ${r.status}`); return r.json(); };
const cache = new Map();
async function ask(text, from, to) {
  let out;
  try { out = (await post('https://translate.wmcloud.org/api/translate', { source_language: from, target_language: to, format: 'text', content: text })).translation; } catch { /* zweiter Weg */ }
  if (!out) out = unesc((await post(`https://cxserver.wikimedia.org/v1/mt/${from}/${to}/MinT`, { html: `<p>${esc(text)}</p>` })).contents);
  if (!out?.trim()) throw new Error('leer');
  return out.replace(/ß/g, 'ss').trim();
}
export function translate(text, from = 'ro', to = 'de') {
  const k = `${from}${to}${text}`; if (cache.has(k)) return cache.get(k);
  const p = ask(text, from, to); cache.set(k, p); p.catch(() => cache.delete(k)); if (cache.size > 400) cache.delete(cache.keys().next().value);
  return p;
}

/* ---------- Sätze ---------- */
const SHORT = /(^|[\s(])(\p{L}|sf|sec|nr|dr|str|cca|ex|etc|prof|ing|gen|art|acad|arh|jud|loc|lat|fr|engl|germ|rom|pron|cf|vol|pag|col|lt|mr|î\.hr|d\.hr|î\.e\.n|e\.n)\.$/iu;
export function sentences(text) {
  const out = []; let a = 0;
  for (const m of text.matchAll(/[.!?…]["”»)]?\s+(?=["„«(]?[\p{Lu}\d])/gu)) {
    const end = m.index + m[0].trimEnd().length; if (SHORT.test(text.slice(a, end))) continue;
    out.push(text.slice(a, end).trim()); a = m.index + m[0].length;
  }
  if (text.slice(a).trim()) out.push(text.slice(a).trim());
  return out;
}

/* ---------- Wort im Satz ---------- */
const toks = (t) => t.toLowerCase().replace(/[äöü]/g, (c) => ({ ä: 'a', ö: 'o', ü: 'u' })[c]).replace(/\([^)]*\)/g, ' ').match(/\p{L}+/gu) || [];
const LITTLE = new Set(['sich', 'etwas', 'jemand', 'jemanden', 'jemandem', 'einen', 'eine', 'sein', 'werden', 'oder', 'und', 'der', 'die', 'das', 'ein', 'mit', 'von', 'zu', 'fur', 'auf', 'in', 'an']);
const inside = (sense, de) => { const all = toks(sense); const main = all.filter((x) => !LITTLE.has(x)); const g = toks(de); return (main.length ? main : all).every((x) => (x.length < 4 ? g.includes(x) : g.some((y) => y.includes(x.slice(0, Math.max(4, x.length - 2)))))); };
// Welche Bedeutung aus dem Wörterbuch kommt in der Übersetzung des Satzes vor?
export const fitting = (senses, de) => (de && senses.find((s) => toks(s).length && inside(s, de))) || null;

// Übersetzt den Satz und sucht darin das Wort an der Stelle at, indem es einmal in Anführungszeichen mitgeschickt wird
export async function inContext(sentence, at, word) {
  const marked = `${sentence.slice(0, at)}"${word}"${sentence.slice(at + word.length)}`;
  const [de, q] = await Promise.all([translate(sentence), translate(marked).catch(() => '')]);
  const m = q.match(/["„“”»«]([^"„“”»«]+)["„“”»«]/)?.[1]?.trim();
  return { de, word: m && m.split(' ').length < 4 && m.toLowerCase() !== word.toLowerCase() && inside(m, de) ? m : null };
}
