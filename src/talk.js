// Gesprächslogik der Offline-Telefonate: versteht ungenau Gehörtes, reagiert auf Rückfragen, Frechheiten und Zwischenfälle.
import { plain } from './engine.js';
import { INSULT, fits } from './content/calls.js';
import { OPTIONAL, eventsOf, talkOf } from './content/talk.js';

const recent = []; // zuletzt gesagte Sätze, auch über mehrere Gespräche
export const any = (l) => { const free = l.filter((x) => !recent.includes(x)); const x = (free.length ? free : l)[Math.floor(Math.random() * (free.length || l.length))]; recent.push(x); if (recent.length > 60) recent.shift(); return x; };
export const norm = (t) => plain(t).replace(/-/g, ' ').replace(/\s+/g, ' ').trim();

/* ---------- Ungenau gehört ---------- */
// Ähnliche Laute gleichsetzen: cardul und gardul, pastile und pascile
const code = (t) => t.replace(/ /g, '').replace(/ch|[gkq]/g, 'c').replace(/b/g, 'p').replace(/d/g, 't').replace(/v/g, 'f').replace(/[zj]/g, 's').replace(/m/g, 'n').replace(/(.)\1+/g, '$1');
function dist(a, b, open) { // Änderungen von a nach b, mit open darf b hinten noch eine Endung haben
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; }
  return open ? Math.min(...p.slice(Math.max(0, b.length - 3))) : p[b.length];
}
const words = (re) => [...new Set(re.source.replace(/\\[bw]\*?/g, ' ').match(/[a-z]{4,}/g) || [])];
export function guess(step, t) { // Was war wohl gemeint? Gibt einen passenden Text zurück
  const h = code(t); if (h.length < 3 || t.split(' ').length > 9) return null;
  let best = null;
  for (const [ro] of step.help) { const c = code(norm(ro)); const d = dist(c, h) / Math.max(c.length, h.length); if (d <= 0.4 && (!best || d < best[0])) best = [d, ro]; }
  const w = t.split(' '); if (best || w.length > 5) return best && best[1]; // einzelne Wörter nur in kurzen Antworten, sonst passt irgendwann alles
  const parts = w.flatMap((_, i) => [1, 2].filter((n) => i + n <= w.length).map((n) => code(w.slice(i, i + n).join(''))));
  for (const o of step.on) {
    if (o[0] === INSULT) continue;
    for (const x of words(o[0])) { const c = code(x); if (c.length < 4 || (c.length < 5 && w.length > 2) || (c.length < 6 && w.length > 3)) continue; for (const p of parts) { const d = dist(c, p, c.length > 4); if (d <= (c.length >= 7 ? 2 : 1) && (!best || d / c.length < best[0])) best = [d / c.length, x]; } }
  }
  return best && best[1];
}

/* ---------- Was man zwischendurch sagt ---------- */
// Klar am Thema vorbei, dann lenkt die Figur zurück
const OFF = /(^| )(film|filme|fotbal|fotbalul|meci|meciul|poezie|poezia|gluma|robot|iubesc|iubire|singur ma|ma simt singur|trist|trista|alegerile|politica|presedinte|capitala|program scrie|scrie mi|muzica mea|visat|inteligenta artificiala)( |$)/;
const RUDE = /\b(nesimtit\w*|idiot\w*|tampit\w*|cretin\w*|imbecil\w*|fraier\w*|prostule|proasto|boule|magarule|dracu\w*|naibii|pula|pulii|fut|futu|fute|futut\w*|pizda|pizdii|muie|sictir|labagi\w*|curva|ma ta|gura ma|taci din gura|cara te)\b/;
const SIDE = [
  ['slow', /\b(mai (rar|incet)|vorbiti (prea )?repede|vorbesti (prea )?repede|vorbiti rar)\b/],
  ['again', /\b(n am inteles|nu inteleg|nu am inteles|mai spuneti|mai zi|mai ziceti|repeta\w*|n am auzit|nu am auzit|nu aud|ce ati (zis|spus)|ce ai zis|poftim|cum adica)\b|^(ce|cum|ha)$/],
  ['wait', /\b(o secunda|o clipa|un moment|moment|stati putin|stai putin|un minut|sa ma gandesc|hm+)\b/],
  ['lang', /\b(germana|engleza|nemteste|englezeste|elvetia\w*|strain\w*|invat romana)\b/],
  ['price', /\b(cat costa|cat e|cat face|cat ma costa|ce pret|cat vine)\b/],
  ['rush', /\b(ma grabesc|mai repede|n am timp|dureaza mult|cat dureaza)\b/],
  ['sorry', /\b(scuze|scuzati|imi pare rau|iertati|pardon)\b/],
  ['how', /\b(ce faceti|ce mai faceti|ce faci|cum merge|cum sunteti)\b/],
  ['hello', /^(buna|buna ziua|buna seara|alo|salut|servus|noroc)( \w+){0,2}$/],
  ['thanks', /^(multumesc|mersi|va multumesc)( \w+){0,2}$/],
];

/* ---------- Vorausdenken: «O bere și niște sarmale» beantwortet zwei Fragen ---------- */
const WEAK = /^(acasa|cadouri|ciocolata|haine|doar|fost|nou|masina|noapte|scoala|trecuta|ieri|plat\w*|prost|rece|problema|mult|putin|zece|opt|cinci|doua|doi|trei|patru|sase|sapte|noua|unu|una|azi|acum|luni|marti|joi|seara|ora|dupa|primul|prima|control\w*|telefon\w*|bani|aici|sunt|pizza|scara|cred|poftim|poftiti|multumesc|desigur|strada|numarul|bloc\w*)$/;
function ahead(steps, i, t, used) {
  const out = [];
  for (let k = i + 1; k < steps.length; k++) {
    const s = steps[k]; if (s.any || s.event || s.done) continue;
    for (const o of s.on) {
      const m = [...t.matchAll(new RegExp(o[0].source, 'g'))].find((x) => x[0].length > 3 && !x[0].includes(' ') && !WEAK.test(x[0]) && !/^(sigur|bine|perfect|merge|vreau|exact|normal|fara|nimic|gata|atat|buna)$/.test(x[0]) && !used.includes(x[0])
        && (!steps.slice(0, k).some((y) => y.on.some((z) => z[0].source === o[0].source)) || (/\b(la|spre|pana la|in) $/.test(t.slice(0, x.index)) && !/\bde la $/.test(t.slice(0, x.index)))));
      if (m) { used.push(m[0]); out.push([k, any(o.slice(1))]); break; }
    }
  }
  return out;
}

const shuffle = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
function plan(c) { // Jedes Gespräch läuft etwas anders ab
  if (c.fight) { const last = c.steps.at(-1); return [c.steps[0], ...shuffle([...c.steps.slice(1, -1), ...talkOf(c).steps]).slice(0, 3 + Math.floor(Math.random() * 3)), last].map((s) => ({ ...s })); }
  const steps = c.steps.filter((_, i) => !(OPTIONAL[c.id] || c.skip || []).includes(i) || Math.random() < 0.6).map((s) => ({ ...s }));
  for (const e of shuffle(eventsOf(c)).slice(0, Math.random() < 0.35 ? 2 : 1)) steps.splice(1 + Math.floor(Math.random() * (steps.length - 1)), 0, { ...e, event: true });
  return steps;
}

export function script(c, fixed) {
  const L = talkOf(c); const steps = fixed ? c.steps.map((s) => ({ ...s })) : plan(c);
  let i = 0; let ask = any(steps[0].ask); let miss = 0; let temper = 0; const said = [];
  const again = () => { const other = steps[i].ask.filter((x) => x !== ask); ask = other.length ? any(other) : ask; return ask; };
  return {
    first: () => [any(c.open), ask], help: () => steps[i].help,
    // heard: kam aus dem Mikrofon, dann darf es auch ungenau sein
    reply: (text, heard) => {
      const s = steps[i]; let t = norm(text); let meant;
      if (!c.fight && RUDE.test(t)) {
        temper++; if (temper > 2) return { lines: [any(L.hangup)], end: true, lost: true };
        return { lines: [any(temper > 1 ? L.rude2 : L.rude), ask], miss: 0 };
      }
      const find = (x) => s.on.find((o) => fits(o[0], x, c.fight));
      const clear = !c.fight && SIDE.slice(0, t.split(' ').length < 4 ? 3 : 2).find((x) => x[1].test(t) && !(t.includes('poftim') && t !== 'poftim'));
      const off = !c.fight && !s.event && OFF.test(t); let hit = clear || off ? null : find(t);
      const side = clear || (!hit && !off && SIDE.find((x) => x[1].test(t)));
      if (side && !hit && L[side[0]] && !(side[0] === 'price' && s.any)) {
        const slow = side[0] === 'slow'; const line = any(L[side[0]]);
        return { lines: side[0] === 'wait' ? [line] : [line, slow ? ask : again()], slow, miss: 0, side: true };
      }
      if (!hit && !c.fight && !off && !s.any && !s.event && !fixed) { // Antwort auf eine spätere Frage: merken und die jetzige nochmal stellen
        const early = ahead(steps, i, t, []).slice(0, 2); if (early.length) { for (const [k] of early) steps[k].done = true; miss = 0; return { lines: [...early.map((x) => x[1]), again()] }; }
      }
      if (!hit && heard && !off && !s.any) { const g = guess(s, t); if (g && find(norm(g))) { meant = g; t = norm(g); hit = find(t); } }
      const back = hit ? any(hit.slice(1)) : s.any && t && !off ? any(s.any) : null;
      if (!back) { miss++; return { lines: [any(heard && miss === 1 && L.unclear ? L.unclear : c.back), miss > 1 ? ask : again()], miss }; }
      miss = 0; const lines = [back];
      if (c.fight) {
        if (said.includes(t)) lines[0] = any(L.same); else if (/\b(mortii|ma ta|ma tii|ma sii|mama)\b/.test(t)) lines[0] = any(L.mother); else if (/\b(va rog|te rog|scuze|domnule)\b/.test(t)) lines[0] = any(L.polite);
        said.push(t);
      } else if (!s.event && hit && !fixed) {
        const m = t.match(hit[0]); for (const [k, line] of ahead(steps, i, t, m ? [m[0]] : []).slice(0, 2)) { steps[k].done = true; lines.push(line); }
      }
      do i++; while (steps[i]?.done);
      if (i >= steps.length) return { lines: [...lines, any(c.end)], end: true, meant };
      ask = any(steps[i].ask); return { lines: [...lines, ask], meant };
    },
  };
}
