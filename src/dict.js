// Offline-Wörterbuch aus Wiktionary und Tatoeba, gebaut mit scripts/dict.py
import { clean, plain } from './engine.js';
import { NET } from './content/net.js';

const files = {};
const load = (n) => (files[n] ||= fetch(`./dict/${n}.json`).then((r) => { if (!r.ok) throw new Error(n); return r.json(); }).catch((e) => { delete files[n]; throw e; }));
const shard = (w) => [...plain(w)].find((c) => c >= 'a' && c <= 'z') || 'a';
export const POS = { n: 'Nomen', v: 'Verb', a: 'Adjektiv', d: 'Adverb', i: 'Ausruf', p: 'Pronomen', r: 'Präposition', c: 'Bindewort', m: 'Zahl', x: 'Ausdruck' };
export const GENDER = { m: 'männlich', f: 'weiblich', n: 'gemischt' };

// Kurzformen mit Bindestrich: [grundform, bedeutung]
const BITS = { mi: 'mir', ți: 'dir', i: 'ihm, ihr oder sie', ni: 'uns', vi: 'euch, Ihnen', li: 'ihnen', le: 'ihnen, sie', m: 'mich', te: 'dich', l: 'ihn, es', o: 'sie, es', s: 'sich', se: 'sich', ne: 'uns', v: 'euch, Sie', n: 'nicht', nu: 'nicht', c: 'dass', că: 'dass', să: 'dass, zu', într: 'in (einem)', dintr: 'aus (einem)', printr: 'durch (einen)', am: 'habe, haben', ai: 'hast', a: 'hat', ați: 'habt', au: 'haben', aș: 'würde', ar: 'würde, würden', mă: 'mich', vă: 'euch, Sie', ce: 'was', de: 'von', e: 'ist', un: 'ein', și: 'und, sich', ul: 'der, das', las: 'lass', dă: 'gib', îi: 'ihm, ihr, ist (Moldau)', da: 'ja, gib' };
export const normal = (w) => clean(w).replace(/^['-]+|['-]+$/g, '');

async function raw(form) {
  const c = shard(form); const [f, w] = await Promise.all([load(`f-${c}`).catch(() => ({})), load(`w-${c}`).catch(() => ({}))]);
  let hits = Object.hasOwn(f, form) ? [].concat(f[form]) : [];
  if (!hits.length && Object.hasOwn(w, form)) hits = w[form].map((e) => `${form}|${e.p}`);
  const out = [];
  for (const h of hits) { const [lemma, p] = h.split('|'); const e = await entry(lemma, p); if (e) out.push(e); }
  return out;
}
// 57 000 seltene Wörter, nur mit Kurzbedeutung. Gebeugte Formen nur über echte Endungen, sonst wird aus Dunărea eine Düne
const ENDS = Object.entries({
  '': 'ul ului ii i ilor uri urile urilor e ele elor a ei ă l lui le lor ua',
  ă: 'a e ei i ii ele elor ile ilor', e: 'i ii ile ilor', ie: 'ia iei ii iile iilor', iune: 'iunea iuni iunii iunile iunilor', ea: 'eaua ele elei elele elelor', or: 'oare oarea oarei oarele oarelor', u: 'i ii ilor ie ia', os: 'oasă oase oasa oasei oasele oși oșii oșilor',
  a: 'ează eze ez ezi ăm ați at ată ate ați ând ase aseră ară am au ai are area ării ările ărilor', i: 'ește ească esc ești im iți it ită ite iți ind ise iseră iră eam eau ea eai ire irea irii irile irilor',
}).flatMap(([add, l]) => l.split(' ').map((cut) => [cut, add])).sort((a, b) => a[0].length - b[0].length);
export const bases = (form) => [form, ...ENDS.filter(([cut]) => form.endsWith(cut) && form.length - cut.length >= 3).map(([cut, add]) => form.slice(0, form.length - cut.length) + add)];
async function rare(form, exact) {
  const r = await load(`r-${shard(form)}`).catch(() => ({})); const get = (w) => { if (!Object.hasOwn(r, w)) return null; const [p, m] = r[w]; return m.startsWith('englisch: ') ? { w, p, en: m.slice(10).split('; '), rare: true } : { w, p, de: m.split(', '), q: 1, rare: true }; };
  if (exact) return get(form);
  for (const b of bases(form)) { const x = get(b); if (x) return x; }
  return null;
}
export async function entry(lemma, p) {
  const w = await load(`w-${shard(lemma)}`); if (!Object.hasOwn(w, lemma)) return rare(lemma, true);
  const e = p ? w[lemma].find((x) => x.p === p) : w[lemma][0];
  return e ? { w: lemma, ...e } : null;
}
// Eigennamen: { kind: v Vorname, n Nachname, o Ort, text, strong }
export async function nameOf(word) {
  const n = await load('names').catch(() => ({})); const f = normal(word); if (!Object.hasOwn(n, f)) return null;
  const [kind, de, strong] = n[f]; return { kind, text: { v: 'Vorname', n: 'Nachname' }[kind] || de, strong: kind === 'v' || !!strong };
}
// Ergebnis: { word, parts?, entries, name? }
export async function lookup(word) {
  const [r, name] = await Promise.all([find(word), nameOf(word)]); return name ? { ...r, name } : r;
}
async function find(word) {
  const form = normal(word); const entries = await raw(form);
  if (!entries.length && !/[-' ]/.test(form)) { const r = await rare(form); return { word: form, entries: r ? [r] : [] }; }
  if (entries.length || !/[-']/.test(form)) return { word: form, entries };
  const bits = form.split(/[-']/).filter(Boolean); const parts = []; let all = [];
  for (const b of bits) {
    if (Object.hasOwn(BITS, b)) { parts.push([b, BITS[b]]); continue; }
    const e = await raw(b); parts.push([b, e[0] ? short(e[0]) : '?']); all = all.concat(e);
  }
  return { word: form, parts, entries: all };
}
export const short = (e) => (e.de?.length ? e.de.slice(0, 3).join(', ') : e.en?.[0] ? `englisch: ${e.en[0]}` : '');
// Welche Form von welchem Wort ist das?
const WHO = ['eu', 'tu', 'el, ea', 'noi', 'voi', 'ei, ele'];
export function formInfo(e, form) {
  if (form === e.w || !e.t) return '';
  const t = e.t; const out = [];
  if (e.p === 'v') {
    for (const [k, n] of [['pr', 'Gegenwart'], ['im', 'Imperfekt'], ['ps', 'Erzählform'], ['mm', 'Vorvergangenheit']]) t[k]?.forEach((f, i) => f === form && out.push(`${WHO[i]}, ${n}`));
    if (t.sj === form) out.push('nach să, el oder ea'); if (t.pp === form) out.push('Partizip, mit am, ai, a'); if (t.ge === form) out.push('Gerundium, «beim …»');
  } else if (e.p === 'n') for (const [k, n] of [['sd', 'mit Artikel'], ['pi', 'Mehrzahl'], ['pl', 'Mehrzahl'], ['pd', 'Mehrzahl mit Artikel'], ['sdg', 'Genitiv oder Dativ'], ['pdg', 'Genitiv oder Dativ, Mehrzahl'], ['sig', 'Genitiv ohne Artikel']]) { if (t[k] === form) out.push(n); } else if (e.p === 'a') for (const [k, n] of [['f', 'weiblich'], ['mp', 'männlich, Mehrzahl'], ['fp', 'weiblich und gemischt, Mehrzahl']]) if (t[k] === form) out.push(n);
  return [...new Set(out)].slice(0, 2).join(' · ');
}

// Alle Zeiten eines Verbs: [name, beispiel, sechs formen]
const AUX = ['am', 'ai', 'a', 'am', 'ați', 'au']; const COND = ['aș', 'ai', 'ar', 'am', 'ați', 'ar']; const WILL = ['voi', 'vei', 'va', 'vom', 'veți', 'vor'];
export function tenses(e) {
  const t = e.t || {}; const out = [];
  const sj = t.pr && (e.w === 'fi' ? ['fiu', 'fii', 'fie', 'fim', 'fiți', 'fie'] : t.pr.map((f, i) => (i === 2 || i === 5 ? t.sj || f : f)));
  if (t.pr) out.push(['Gegenwart', 'azi', t.pr]);
  if (t.pp) out.push(['Vergangenheit', 'ieri', AUX.map((a) => `${a} ${t.pp}`)]);
  if (t.im) out.push(['Früher immer', 'pe vremuri', t.im]);
  if (sj) out.push(['Zukunft im Alltag', 'mâine', sj.map((f) => `o să ${f}`)], ['Nach să', 'vreau', sj.map((f) => `să ${f}`)]);
  out.push(['Zukunft, förmlich', 'în știri', WILL.map((a) => `${a} ${e.w}`)], ['Würde', 'dacă', COND.map((a) => `${a} ${e.w}`)]);
  if (t.pp) out.push(['Hätte', 'dacă știam', COND.map((a) => `${a} fi ${t.pp}`)]);
  if (t.mm) out.push(['Hatte schon', 'înainte', t.mm]);
  if (t.ps) out.push(['Erzählform', 'în cărți', t.ps]);
  return out;
}
export const PERSONS = WHO;

/* ---------- Suche ---------- */
let idx;
export async function search(q, n = 30) {
  idx ||= (await load('index')).map((x) => [...x, plain(x[0]), plain(x[2])]);
  const p = plain(q).replace(/^a (?=\S)/, ''); if (!p) return [];
  const score = (x) => (x[3] === p ? 0 : x[4].split(', ').includes(p) ? 1 : x[3].startsWith(p) ? 2 : x[4].startsWith(p) ? 3 : ` ${x[4]}`.includes(` ${p}`) ? 4 : p.length > 3 && x[3].includes(p) ? 5 : 9);
  return idx.map((x) => [score(x), x]).filter((x) => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
}
// Findet die Suche wenig: gebeugte Formen und seltene Wörter
export async function searchMore(q) {
  const f = normal(q).replace(/^a (?=\S)/, ''); if (f.length < 3) return [];
  const a = (await lookup(f).catch(() => ({ entries: [] }))).entries.map((e) => [e.w, e.p, short(e)]); const p = plain(f);
  const r = await load(`r-${shard(f)}`).catch(() => ({}));
  return [...a, ...Object.keys(r).filter((w) => plain(w).startsWith(p) && !a.some((x) => x[0] === w)).slice(0, 12).map((w) => [w, ...r[w]])];
}
export async function randomWord() { idx ||= (await load('index')).map((x) => [...x, plain(x[0]), plain(x[2])]); return idx[200 + Math.floor(Math.random() * 2500)][0]; }

/* ---------- Wortnetz ---------- */
export async function web(lemma) {
  const w = (await load(`w-${shard(lemma)}`).catch(() => ({})))[lemma] || []; const seen = new Set([lemma]); const groups = [];
  const add = (name, list) => { const x = (list || []).filter((y) => !seen.has(y) && seen.add(y)).slice(0, 7); if (x.length) groups.push({ name, words: x }); };
  const own = Object.hasOwn(NET, lemma) ? NET[lemma] : {};
  add('Gleich oder ähnlich', [...(own.syn || []), ...w.flatMap((e) => e.syn || [])]);
  add('Gegenteil', [...(own.ant || []), ...w.flatMap((e) => e.ant || [])]);
  add('Dazu gehört', own.mit);
  add('Was man damit macht', own.tun);
  add('Wortfamilie', [...(own.fam || []), ...w.flatMap((e) => e.rel || [])]);
  const back = Object.entries(NET).filter(([k, v]) => k !== lemma && Object.values(v).some((l) => Array.isArray(l) && l.includes(lemma))).map(([k]) => k);
  add('Kommt vor bei', back);
  for (const g of groups) g.words = await Promise.all(g.words.map(async (x) => { const e = await entry(x.replace(/^a (se )?/, '')).catch(() => null); return [x, e ? short(e).split(', ').slice(0, 2).join(', ') : '']; }));
  return { note: own.note, groups };
}
