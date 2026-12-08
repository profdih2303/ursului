import { UNITS, ACCENT, WORDS } from './content.js';
import { LINES, MISSIONS } from './content/goal.js';
import { VOCAB } from './content/words.js';
import { CURSE } from './content/curse.js';
import { NATIVE } from './content/native.js';
import { HIGH, IDIOMS } from './content/high.js';
import { canMake, freshKeys, generated, learn, lessonSkill, ranking, remember, skillOf, weakest } from './skills.js';

/* ---------- Datum: immer lokale Zeit, nie UTC ---------- */
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
export const daysBetween = (a, b) => {
  const u = (k) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((u(b) - u(a)) / 864e5);
};
export const weekKey = (d = new Date()) => addDays(dayKey(d), -((d.getDay() + 6) % 7)); // Montag

/* ---------- Zufall ---------- */
export function seeded(str) {
  let h = 1779033703;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 3432918353) | 0;
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const shuffle = (a, rnd = Math.random) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

/* ---------- Textvergleich ---------- */
export const clean = (s) => s.toLowerCase().normalize('NFC').replace(/ş/g, 'ș').replace(/ţ/g, 'ț')
  .replace(/[’`´]/g, "'").replace(/[.,!?;:«»"„”()]/g, '').replace(/\s+/g, ' ').trim();
export const plain = (s) => clean(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
export const tokens = (ro) => {
  const t = ro.replace(/[.,!?;:]/g, '').split(/\s+/).filter(Boolean);
  t[0] = t[0][0].toLowerCase() + t[0].slice(1);
  return t;
};

/* ---------- Aufgaben ---------- */
export const LESSONS = UNITS.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u })));
const lessonById = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
const S_TYPES = ['listen', 'build', 'dict', 'speak'];
const S_HARD = ['dict', 'build', 'dict', 'speak']; // ab Linie 3: selber bilden statt auswählen
export const lineOf = (u) => Math.floor(UNITS.indexOf(u) / 6);
export const lineUnits = (i) => UNITS.slice(i * 6, i * 6 + 6);
const ALL_WORDS = Object.entries(VOCAB).flatMap(([unit, list]) => list.map((w) => ({ ...w, unit })));
let looked = () => ({}); export const linkLooked = (fn) => { looked = fn; }; // der Speicher meldet sich hier an, sonst gäbe es einen Import-Kreis
const wordByRo = Object.fromEntries(ALL_WORDS.map((w) => [w.ro, w]));

// Schlüssel: "u1a:x:0" oder "u1a:s:2:build" oder "a1:s:0:speak" oder "w:3"
export function exercise(key) {
  const [id, kind, i, type] = key.split(':');
  if (id === 'v') { // "v:chirie:type"
    const w = wordByRo[kind];
    if (!w) return null;
    const base = { key, vocab: true, why: w.pl && i !== 'pl' ? `Mehrzahl: ${w.pl}` : '' };
    if (i === 'pick') return { ...base, type: 'pick', de: 'Was bedeutet das?', ro: w.ro, answer: w.de, options: shuffle([w.de, ...shuffle(VOCAB[w.unit].filter((o) => o.ro !== w.ro)).slice(0, 3).map((o) => o.de)]) };
    if (i === 'pl') return { ...base, type: 'gap', title: 'Wie heisst die Mehrzahl?', de: `${w.ro} (${w.de})`, ro: '___', hint: 'Mehrzahl ohne Artikel', answer: w.pl };
    const verb = w.ro.startsWith('a ') ? 2 : 0;
    return { ...base, type: 'gap', title: 'Wie heisst das auf Rumänisch?', de: w.de, ro: '___', hint: `${w.ro.slice(0, verb + 1)}…, ${w.ro.length - verb} Zeichen`, answer: w.ro };
  }
  if (id === 'g') return generated(kind, i);
  if (id === 'h') return high(key, kind, i, type);
  if (id === 'd') return bigWord(key, kind, i);
  if (id === 't') return sentence(key, kind, i);
  if (id === 'f') { // Fluchkurs: "f:f1:3:mean"
    const group = CURSE.find((c) => c.id === kind); const it = group?.i[i]; if (!it) return null;
    const others = []; for (const x of shuffle(CURSE.flatMap((c) => (c === group ? [...c.i, ...c.i] : c.i)))) if (others.length < 3 && ![it, ...others].some((y) => y[1] === x[1] || y[0] === x[0])) others.push(x); const back = type === 'say';
    return { key, type: 'pick', curse: true, title: back ? 'Was sagst du?' : 'Was heisst das?', de: it[1], ro: back ? '' : it[0], answer: it[back ? 0 : 1], options: shuffle([it, ...others]).map((x) => x[back ? 0 : 1]), why: it[2], say: it[0] };
  }
  if (id === 'l') { // selbst nachgeschlagene Wörter, die Daten liegen im Spielstand
    const all = looked(); const me = all[kind]; if (!me) return null;
    const base = { key, vocab: true, why: '' };
    if (i === 'type') return { ...base, type: 'gap', title: 'Wie heisst das auf Rumänisch?', de: me.de, ro: '___', hint: `${kind.slice(0, 1)}…, ${kind.length} Zeichen`, answer: kind };
    const rest = [...Object.values(all).map((x) => x.de), ...shuffle(ALL_WORDS).slice(0, 4).map((x) => x.de)].filter((d) => d && d !== me.de);
    return { ...base, type: 'pick', de: 'Was bedeutet das?', ro: kind, answer: me.de, options: shuffle([me.de, ...shuffle([...new Set(rest)]).slice(0, 3)]) };
  }
  const nat = NATIVE.find((n) => n.id === id);
  if (nat) { const it = nat.say[i]; return it && { key, type: 'speak', ro: it[0], de: it[1], tip: it[2] }; }
  if (id === 'w') {
    const [word, std, de] = WORDS[kind];
    const wrong = shuffle(WORDS.filter((w) => w[0] !== word)).slice(0, 2).map((w) => w[2]);
    return { key, type: 'pick', de: 'Was bedeutet das Moldau-Wort?', ro: word, answer: de, options: shuffle([de, ...wrong]), why: `${word} = ${std} (Standard)`, dialect: true };
  }
  const acc = ACCENT.find((a) => a.id === id);
  if (acc) {
    const it = acc.items[i];
    return it && { key, type: 'speak', ro: it[0], de: it[1], tip: it[2], dialect: !!acc.dialect };
  }
  const l = lessonById[id];
  if (!l) return null;
  if (kind === 'x') {
    const x = l.x[i];
    return x && { ...x, key, ...(x.type === 'pick' && { answer: x.options[0], options: shuffle(x.options) }) };
  }
  const sent = l.s[i];
  if (!sent) return null;
  const [ro, de] = sent;
  const ex = { key, type, ro, de };
  if (type === 'listen') ex.options = shuffle([de, ...shuffle(l.s.filter((s) => s[0] !== ro)).slice(0, 2).map((s) => s[1])]);
  if (type === 'build' || type === 'dict') {
    const right = tokens(ro);
    const extra = shuffle([...new Set(l.s.filter((s) => s[0] !== ro).flatMap((s) => tokens(s[0])))].filter((w) => !right.includes(w))).slice(0, 2);
    ex.bank = shuffle([...right, ...extra]);
  }
  return ex;
}

// Der fertige rumänische Satz einer Aufgabe, zum Anhören und Nachschlagen
export function spoken(x) {
  if (x.type === 'err') { if (/[(]/.test(x.fix)) return ''; return x.ro.split(' ').map((w) => (clean(w) === clean(x.wrong) ? (/^\p{Lu}/u.test(w) ? x.fix[0].toUpperCase() + x.fix.slice(1) : x.fix) + (w.match(/[.,!?]+$/)?.[0] || '') : w)).join(' '); }
  if (!['gap', 'pick'].includes(x.type)) return x.ro;
  if (!x.ro.includes('___')) return x.ro;
  const a = (x.answer || x.options[0]).split('|')[0];
  return x.ro.replace('___', x.ro.startsWith('___') ? a[0].toUpperCase() + a.slice(1) : a);
}

export const isSpeak = (k) => k.endsWith(':speak');
// Beim zweiten Mal kommt nicht dieselbe Lektion: ein Teil bekannt, der Rest neu gebaut, Satzaufgaben in anderer Form
const extra = (st, l, n) => (st && canMake(lessonSkill(l.id)) ? freshKeys(st, lessonSkill(l.id), n) : []);
export function lessonKeys(l, st) {
  if (st?.stars[l.id]) {
    const neu = extra(st, l, 6); const types = lineOf(l.unit) > 1 ? S_HARD : S_TYPES;
    return shuffle([...neu, ...shuffle(l.x.map((_, i) => `${l.id}:x:${i}`)).slice(0, neu.length ? 3 : 8), ...shuffle(l.s.map((_, i) => `${l.id}:s:${i}:${types[Math.floor(Math.random() * 4)]}`)).slice(0, l.scene ? 8 : 4)]);
  }
  const x = l.x.map((_, i) => `${l.id}:x:${i}`);
  const offset = LESSONS.findIndex((y) => y.id === l.id);
  const s = l.s.map((_, i) => `${l.id}:s:${i}:${(lineOf(l.unit) > 1 ? S_HARD : S_TYPES)[(i + offset) % 4]}`);
  if (l.scene) l.s.forEach((_, i) => { const k = `${l.id}:s:${i}:speak`; if (!s.includes(k)) s.push(k); });
  const out = [];
  while (x.length || s.length) { if (x.length) out.push(x.shift()); if (s.length) out.push(s.shift()); }
  return out;
}
const typed = (list, n) => shuffle(list).slice(0, n).map((w) => `v:${w.ro}:type`);
export const bossKeys = (u, st) => shuffle([...(st ? shuffle(u.lessons).flatMap((l) => extra(st, l, 1)) : []), ...(lineOf(u) ? typed(VOCAB[u.id], 8) : []), ...u.lessons.flatMap((l) => [
  ...shuffle(l.x.map((_, i) => `${l.id}:x:${i}`)).slice(0, 3),
  `${l.id}:s:${Math.floor(Math.random() * l.s.length)}:${Math.random() < 0.5 ? 'build' : 'dict'}`,
])]);
// Abschlussprüfung: 40 Aufgaben quer durch alle Linien, fast nur selber bilden
export const finalKeys = () => shuffle([
  ...LINES.flatMap((_, n) => {
    const ls = LESSONS.filter((l) => lineOf(l.unit) === n);
    return [...shuffle(ls.flatMap((l) => l.x.map((x, i) => [x, `${l.id}:x:${i}`]).filter(([x]) => x.type !== 'pick').map((y) => y[1]))).slice(0, 5),
      ...shuffle(ls).slice(0, 2).map((l) => `${l.id}:s:${Math.floor(Math.random() * l.s.length)}:dict`)];
  }),
  ...typed(ALL_WORDS, 12),
]);
// Die Einstufung prüft nur Linie 1. Weiter vorne einsteigen geht über die Billettkontrollen.
export const placementKeys = () => lineUnits(0).flatMap((u) => [`${u.lessons[0].id}:x:1`, `${u.lessons[0].id}:x:2`, `${u.lessons[1].id}:x:4`]);
export function placementUnit(results) { // erste Einheit mit mehr als einem Fehler
  for (const u of lineUnits(0)) {
    if (results.filter((r) => !r.ok && u.lessons.some((l) => r.key.startsWith(l.id))).length > 1) return UNITS.indexOf(u);
  }
  return 6;
}
export function practiceKeys(kind, lessons, st) {
  const pool = lessons.length ? lessons : LESSONS.slice(0, 3);
  const s = (types) => shuffle(pool.flatMap((l) => l.s.map((_, i) => `${l.id}:s:${i}:${types[Math.floor(Math.random() * types.length)]}`)));
  const x = shuffle(pool.flatMap((l) => l.x.map((_, i) => `${l.id}:x:${i}`)));
  if (kind === 'listen') return s(['listen', 'dict']).slice(0, 10);
  if (kind === 'speak') return s(['speak']).slice(0, 8);
  const neu = (n) => { const ls = pool.filter((l) => st && canMake(lessonSkill(l.id))); return ls.length ? shuffle(Array.from({ length: n }, () => ls[Math.floor(Math.random() * ls.length)]).flatMap((l) => extra(st, l, 1))) : []; };
  if (kind === 'blitz') return shuffle([...neu(60), ...x.slice(0, 30)].filter((k) => exercise(k).type !== 'gap')).slice(0, 40);
  const g = [...new Set(neu(9))]; return shuffle([...g, ...x.slice(0, 12 - g.length)]);
}

export function grade(ex, v) {
  if (ex.type === 'pick') return { ok: v === ex.answer, solution: ex.ro.includes('___') ? ex.ro.replace('___', ex.answer) : ex.answer };
  if (ex.type === 'listen') return { ok: v === ex.de, solution: `${ex.ro} = ${ex.de}` };
  if (ex.type === 'gap') {
    const all = ex.answer.split('|'); // weitere richtige Varianten
    ex = { ...ex, answer: all.find((a) => clean(a) === clean(v)) || all.find((a) => plain(a) === plain(v)) || all[0] };
    const solution = ex.vocab ? ex.answer : ex.ro.replace('___', ex.ro.startsWith('___') ? ex.answer[0].toUpperCase() + ex.answer.slice(1) : ex.answer);
    if (ex.vocab && ex.answer.startsWith('a ') && !clean(v).startsWith('a ')) v = `a ${v}`;
    if (clean(v) === clean(ex.answer)) return { ok: true, solution };
    if (plain(v) === plain(ex.answer)) return { ok: true, solution, note: `Fast perfekt, achte auf die Zeichen: ${ex.answer}` };
    return { ok: false, solution };
  }
  if (ex.type === 'err') return { ok: clean(v) === clean(ex.wrong), solution: `${ex.wrong} → ${ex.fix}` };
  if (ex.type === 'build' || ex.type === 'dict') {
    const want = tokens(ex.ro);
    if (v.join(' ') === want.join(' ')) return { ok: true, solution: ex.ro };
    const same = [...v].sort().join(' ') === [...want].sort().join(' ');
    if (same && ex.type === 'build') return { ok: true, solution: ex.ro, note: `Alle Wörter stimmen. Üblich ist diese Reihenfolge: ${ex.ro}` };
    return { ok: false, solution: ex.ro };
  }
  return { ok: true };
}

/* ---------- Spielstand ---------- */
export const fresh = () => ({
  v: 1, onboarded: false, xp: 0, honey: 50, days: {}, streak: 0, last: null, freezes: 1,
  stars: {}, bosses: {}, open: 0, mistakes: {}, counts: {}, quests: {}, league: 0, week: weekKey(), weekXp: 0, leagueNews: null,
  outfits: [], outfit: null, boostUntil: 0, badges: {}, texts: [],
  words: {}, rev: {}, missions: {}, final: null,
  skill: {}, seen: [], looked: {}, act: {}, said: [], calls: {}, pairs: {}, more: {}, sent: {}, pos: null, high: {}, levels: 1, chest: '', decor: [], paint: null, paints: [], cups: {},
  settings: { sound: true, audioOnly: false, mic: true, times: ['18:30'], inCalendar: '', phoneVoice: false, loud: false, aiCall: false },
});

export const LEAGUES = ['Holz', 'Bronze', 'Silber', 'Gold', 'Bernstein', 'Voroneț-Blau'];
const BOTS = ['Ionuț', 'Ilinca', 'Costel', 'Mădălina', 'Vasile', 'Smaranda', 'Răzvan', 'Anca', 'Gheorghe', 'Bianca', 'Doru', 'Lăcrămioara', 'Ștefan', 'Catinca'];
export function leagueTable(st, now = new Date()) {
  const ended = weekKey(now) !== st.week;
  const [y, m, d] = st.week.split('-').map(Number);
  const part = ended ? 1 : Math.min(1, Math.max(0, (now - new Date(y, m - 1, d)) / (7 * 864e5)));
  const rnd = seeded(st.week + st.league);
  const rows = BOTS.map((name) => {
    const goal = (30 + rnd() ** 1.6 * 420) * (1 + st.league * 0.35);
    return { name, xp: Math.floor(goal * part ** (0.7 + rnd() * 0.8)) };
  });
  return [...rows, { name: 'Du', me: true, xp: st.weekXp }].sort((a, b) => b.xp - a.xp || (b.me ? 1 : -1));
}

export const QUESTS = {
  xp: ['Sammle 40 XP', 40], lessons: ['Schliesse 2 Lektionen ab', 2], speak: ['Sprich 5 Sätze nach', 5],
  fixed: ['Korrigiere 3 alte Fehler', 3], perfect: ['Schaffe 1 Runde ohne Fehler', 1], combo: ['Schaffe eine 8er-Serie', 8],
  listen: ['Löse 5 Höraufgaben', 5], calls: ['Führe 1 Telefonat', 1], fresh: ['Löse 10 nie gesehene Aufgaben', 10], pairs: ['Erkenne 8 Laute im Hörtest', 8], read: ['Lies 1 Text mit Quiz', 1],
};
// Belohnungen: Tagestruhe nach allen drei Quests, Wochenziele, Levelaufstieg
export const WEEK_GOALS = [[100, 20], [250, 40], [500, 80], [900, 150]];
export const weekGot = (st) => (st.cups.week === st.week ? st.cups.got : []);
export function takeWeek(st, i) { const got = weekGot(st); if (got.includes(i) || st.weekXp < WEEK_GOALS[i][0]) return 0; st.cups = { week: st.week, got: [...got, i] }; st.honey += WEEK_GOALS[i][1]; return WEEK_GOALS[i][1]; }
export const chestReady = (st, day = dayKey()) => st.chest !== day && questIds(day).every((id) => (today(st, day).n[id] || 0) >= QUESTS[id][1]);
export function openChest(st, now = new Date(), rnd = Math.random) {
  const day = dayKey(now); if (!chestReady(st, day)) return null; st.chest = day; bump(st, 'chests', 1, day);
  const honey = 30 + Math.floor(rnd() * 8) * 10; st.honey += honey; const luck = rnd();
  if (luck < 0.15 && st.freezes < 2) { st.freezes += 1; return { honey, more: 'Serienschutz' }; }
  if (luck < 0.45) { st.boostUntil = Math.max(st.boostUntil, +now) + 9e5; return { honey, more: 'Doppelte XP für 15 Minuten' }; }
  return { honey };
}
export const levelGift = (st) => { let n = 0; for (let l = st.levels + 1; l <= level(st.xp).n; l++) n += l % 5 ? 20 : 100; return n; };
export function takeLevels(st) { const n = levelGift(st); st.levels = Math.max(st.levels, level(st.xp).n); st.honey += n; return n; }
export const questIds = (day) => shuffle(Object.keys(QUESTS), seeded('q' + day)).slice(0, 3);
export const today = (st, day = dayKey()) => st.quests.day === day ? st.quests : { day, n: {}, claimed: [] };
export const dueMistakes = (st, day = dayKey()) => Object.keys(st.mistakes).filter((k) => st.mistakes[k].due <= day && exercise(k));
export function shownStreak(st, day = dayKey()) {
  if (!st.last) return 0;
  return daysBetween(st.last, day) - 1 <= st.freezes ? st.streak : 0;
}

// Neue Woche: Auf- oder Abstieg
export function rollover(st, now = new Date()) {
  const wk = weekKey(now);
  if (st.week === wk) return;
  const rank = leagueTable(st, now).findIndex((r) => r.me) + 1;
  const played = st.weekXp > 0;
  const from = st.league;
  if (played && rank <= 5) st.league = Math.min(LEAGUES.length - 1, st.league + 1);
  else if (rank > 12) st.league = Math.max(0, st.league - 1);
  const honey = played ? [150, 100, 70, 40, 40][rank - 1] || 0 : 0; st.honey += honey; if (played && rank <= 3) bump(st, 'podium', 1, dayKey(now));
  st.leagueNews = played ? { rank, from, to: st.league, honey } : null;
  st.week = wk; st.weekXp = 0;
}

export function addXp(st, xp, now = new Date()) {
  rollover(st, now);
  const day = dayKey(now);
  const gained = xp * (st.boostUntil > +now ? 2 : 1);
  if (!gained) return 0;
  if (st.last !== day) {
    const missed = st.last ? daysBetween(st.last, day) - 1 : 0;
    if (st.last && missed <= st.freezes) { st.freezes -= Math.max(0, missed); st.streak += 1; } else st.streak = 1;
    st.last = day;
  }
  st.xp += gained; st.weekXp += gained;
  st.days[day] = (st.days[day] || 0) + gained;
  bump(st, 'xp', gained, day);
  return gained;
}
export function bump(st, id, n, day = dayKey()) {
  st.quests = today(st, day);
  st.quests.n[id] = id === 'combo' ? Math.max(st.quests.n[id] || 0, n) : (st.quests.n[id] || 0) + n;
  st.counts[id] = id === 'combo' ? Math.max(st.counts[id] || 0, n) : (st.counts[id] || 0) + n;
}

const BOX = [0, 1, 3, 7];
export function trackAnswer(st, ex, ok, day = dayKey(), { hinted = false, marks = false } = {}) {
  const [src, id] = ex.key.split(':');
  learn(st, ex.curse ? null : skillOf(ex), ok, day, hinted);
  if (ex.type === 'gap' && ok && /[ăâîșț]/.test(ex.answer)) learn(st, 'dia', !marks, day);
  if (src === 'g') { remember(st, ex); if (ok) bump(st, 'fresh', 1, day); return; }
  if (src === 'h' || src === 'd' || src === 't') { trackLong(st, src, ex.key, ok && !hinted, day); if (ok) bump(st, 'fresh', 1, day); return; }
  if (src === 'f') { if (ok) bump(st, 'curse', 1, day); return; }
  if (src === 'l') {
    const l = st.looked[id]; if (!l) return;
    if (!ok) st.looked[id] = { ...l, b: Math.max(0, l.b - 2), due: day }; else if (l.due <= day) { const b = Math.min(WORD_DAYS.length - 1, l.b + 1); st.looked[id] = { ...l, b, due: addDays(day, WORD_DAYS[b]) }; }
    return;
  }
  if (ex.vocab) { trackWord(st, ex.key.split(':')[1], ok, day); return; }
  const m = st.mistakes[ex.key];
  if (ok) {
    if (ex.type === 'speak') bump(st, 'speak', 1, day);
    if (ex.type === 'listen' || ex.type === 'dict') bump(st, 'listen', 1, day);
    if (m && m.due <= day) {
      bump(st, 'fixed', 1, day);
      if (m.box + 1 >= BOX.length) delete st.mistakes[ex.key];
      else st.mistakes[ex.key] = { box: m.box + 1, due: addDays(day, BOX[m.box + 1]) };
    }
  } else if (ex.type !== 'speak') st.mistakes[ex.key] = { box: 0, due: day };
}

/* ---------- Wortschatz: wächst nur, wenn man das Wort nach Tagen noch kann ---------- */
const WORD_DAYS = [0, 1, 3, 7, 16, 35, 90];
const SOLID = 4; // viermal richtig, verteilt über mindestens 11 Tage
// k = wie oft richtig, zählt sofort. b = Stufe im Langzeitgedächtnis, steigt nur an einem späteren Tag.
const LEARNED = 2;
const times = (w) => (w ? w.k ?? Math.min(LEARNED, w.b) : 0);
function trackWord(st, ro, ok, day) {
  const w = st.words[ro] || { b: 0, due: day }; const k = Math.max(0, Math.min(LEARNED, times(w) + (ok ? 1 : -1)));
  if (!ok) st.words[ro] = { b: Math.max(0, w.b - 2), due: day, k };
  else if (w.due <= day) { const b = Math.min(WORD_DAYS.length - 1, w.b + 1); st.words[ro] = { b, due: addDays(day, WORD_DAYS[b]), k }; } else st.words[ro] = { ...w, k };
}
// Überfällige Wörter zählen erst nach dem Auffrischen wieder
export const solidWords = (st, day = dayKey()) => ALL_WORDS.filter((w) => st.words[w.ro]?.b >= SOLID && st.words[w.ro].due > day).length;
export const wordCount = ALL_WORDS.length;
export const dueWords = (st, day = dayKey(), list = ALL_WORDS) => list.filter((w) => st.words[w.ro]?.due <= day);
export function wordKeys(st, unitId, day = dayKey()) {
  const list = unitId ? VOCAB[unitId] : ALL_WORDS;
  let use = shuffle(dueWords(st, day, list));
  if (unitId) { const half = shuffle(list.filter((w) => st.words[w.ro]?.due > day && times(st.words[w.ro]) < LEARNED)); use = [...use, ...half.slice(0, 6), ...list.filter((w) => !st.words[w.ro]), ...half.slice(6)]; }
  if (!use.length && unitId) use = shuffle(list);
  return use.slice(0, 12).map((w) => { const x = st.words[w.ro]; const b = Math.max(x?.b || 0, times(x)); return `v:${w.ro}:${!times(x) ? 'pick' : b === 2 && w.pl ? 'pl' : 'type'}`; });
}
/* ---------- Persönliches Training ---------- */
// Vornamen, die früher fälschlich als Wort gespeichert wurden, und die «Düne» aus Dunărea: nie abfragen
const NAMES = new Set('maria alina sanda florin cezar ion bob ludovic ana mihai andrei elena ioana dună'.split(' ')); export const noWord = (w) => NAMES.has(w);
const mineOf = (st) => Object.entries(st.looked).filter(([w, l]) => !noWord(w) && l.de && !l.de.startsWith('englisch') && (l.keep || l.n > 1));
export const dueMine = (st, day = dayKey()) => mineOf(st).filter(([, l]) => l.due <= day).map(([w]) => w);
export const mineKeys = (st, day = dayKey()) => { const due = shuffle(dueMine(st, day)); return (due.length ? due : shuffle(mineOf(st).map(([w]) => w))).slice(0, 12).map((w) => `l:${w}:${st.looked[w].b > 0 ? 'type' : 'pick'}`); };
// Neue, nie gesehene Aufgaben zu den grössten Schwächen, dazu ein paar alte Fehler und eigene Wörter, gut gemischt
export function coachKeys(st, only, day = dayKey()) {
  if (only) return freshKeys(st, only, 12);
  const weak = weakest(st, day); const ids = weak.length ? weak.map((w) => w.id) : ['art', 'pres', 'perf'];
  const share = [[12], [7, 5], [5, 4, 3]][ids.length - 1]; const old = shuffle(dueMistakes(st, day)).slice(0, 2); const own = dueMine(st, day).slice(0, 2).map((w) => `l:${w}:${st.looked[w].b > 0 ? 'type' : 'pick'}`);
  const mix = shuffle([...ids.flatMap((id, i) => freshKeys(st, id, share[i])), ...old, ...own]);
  // nicht zweimal dasselbe Thema hintereinander, wenn es sich vermeiden lässt
  const out = []; const topic = (k) => k.split(':').slice(0, 2).join(':');
  while (mix.length) { const i = Math.max(0, mix.findIndex((k) => !out.length || topic(k) !== topic(out.at(-1)))); out.push(...mix.splice(i, 1)); }
  return out;
}
export { ranking };
// Ausgleich nach vier Arten zu lernen: verstehen, benutzen, Regeln und Wörter, Tempo
export const STRANDS = [['in', 'Verstehen', 'Hören und Lesen'], ['out', 'Benutzen', 'Sprechen und Schreiben'], ['form', 'Genau hinschauen', 'Regeln, Wörter, Laute'], ['flow', 'Flüssig werden', 'Bekanntes schneller']];
export function act(st, strand, min, day = dayKey()) { const d = st.act[day] || {}; st.act[day] = { ...d, [strand]: Math.round(((d[strand] || 0) + min) * 10) / 10 }; const k = Object.keys(st.act).sort(); while (k.length > 60) delete st.act[k.shift()]; }
export const strandWeek = (st, day = dayKey()) => { const sum = { in: 0, out: 0, form: 0, flow: 0 }; for (let i = 0; i < 7; i++) for (const [k, v] of Object.entries(st.act[addDays(day, -i)] || {})) sum[k] += v; return sum; };

// Anteil 0 bis 1: jede gefestigte Stufe zählt
export const wordShare = (st, unitId) => VOCAB[unitId].reduce((n, w) => n + times(st.words[w.ro]), 0) / (VOCAB[unitId].length * LEARNED);
export const unitWords = (st, unitId, day = dayKey()) => { const l = VOCAB[unitId]; return { all: l.length, learned: l.filter((w) => times(st.words[w.ro]) >= LEARNED).length, solid: l.filter((w) => st.words[w.ro]?.b >= SOLID).length, due: dueWords(st, day, l).length }; };

/* ---------- Offene Strecke: tausende Wörter und Sätze nach der Häufigkeit, nie zu Ende ---------- */
let big = { words: [], sents: [] }; let wordAt = new Map(); let sentAt = new Map();
export const linkMore = (d) => { big = d; wordAt = new Map(d.words.map((w, i) => [w[0], i])); sentAt = new Map(d.sents.map((s, i) => [s[0], i])); };
export const bigCount = () => ({ words: big.words.length, sents: big.sents.length });
const near = (list, i, n, ok) => { const out = []; const at = Math.max(0, i - 40); for (const j of [...shuffle(Array.from({ length: 80 }, (_, k) => at + k)), ...shuffle(list.map((_, k) => k))]) { const x = list[j]; if (out.length >= n) break; if (x && j !== i && ok(x) && !out.some((y) => y[0] === x[0] || y[1] + y[2] === x[1] + x[2])) out.push(x); } return out; };
function bigWord(key, w, mode) {
  const i = wordAt.get(w); if (i === undefined) return null; const [, p, de, , pl] = big.words[i]; const ro = p === 'v' ? `a ${w}` : w;
  const base = { key, vocab: true, say: ro, why: pl && mode !== 'pl' ? `Mehrzahl: ${pl}` : '' };
  if (mode === 'pl' && pl) return { ...base, say: pl, type: 'gap', title: 'Wie heisst die Mehrzahl?', de: `${w} (${de})`, ro: '___', hint: 'Mehrzahl ohne Artikel', answer: pl };
  const firsts = new Set(de.split(', ')); const o = near(big.words, i, 3, (x) => x[1] === p && !x[2].split(', ').some((d) => firsts.has(d)));
  if (mode === 'type') return { ...base, type: 'gap', title: 'Wie heisst das auf Rumänisch?', de: `${de} (${w[0]}…)`, ro: '___', hint: `${w.slice(0, 2)}…, ${w.length} Zeichen`, answer: ro };
  if (mode === 'back') return { ...base, ro: '', curse: false, type: 'pick', title: 'Wie heisst das auf Rumänisch?', de, answer: ro, options: shuffle([ro, ...o.map((x) => (p === 'v' ? `a ${x[0]}` : x[0]))]) };
  return { ...base, type: 'pick', de: 'Was bedeutet das?', ro, answer: de, options: shuffle([de, ...new Set(o.map((x) => x[2]))]) };
}
function sentence(key, ro, mode) {
  const i = sentAt.get(ro); if (i === undefined) return null; const de = big.sents[i][1]; const right = tokens(ro);
  if (mode === 'listen') return { key, type: 'listen', ro, de, options: shuffle([de, ...near(big.sents, i, 2, (x) => x[1] !== de).map((x) => x[1])]) };
  if (mode === 'gap') { // das längste Wort fehlt
    const w = right.filter((x) => !x.includes('-')).sort((a, b) => b.length - a.length)[0]; const m = w && ro.match(new RegExp(`(?<![\\p{L}-])${w}(?![\\p{L}-])`, 'iu'));
    if (m) return { key, type: 'gap', ro: ro.slice(0, m.index) + '___' + ro.slice(m.index + w.length), de, hint: `${w[0]}…, ${w.length} Buchstaben`, answer: m[0], why: '' };
  }
  const more = [...new Set(near(big.sents, i, 4, () => true).flatMap((x) => tokens(x[0])))].filter((x) => !right.includes(x));
  return { key, type: mode === 'dict' ? 'dict' : 'build', ro, de, bank: shuffle([...right, ...shuffle(more).slice(0, 3)]) };
}
function high(key, group, i, mode) {
  if (group === 'idi') {
    const it = IDIOMS[i]; if (!it) return null; const back = mode === 'say'; const o = shuffle(IDIOMS.filter((x) => x !== it)).slice(0, 3);
    return { key, type: 'pick', title: back ? 'Welche Redewendung passt?' : 'Was heisst das wirklich?', de: it[1], ro: back ? '' : it[0], answer: it[back ? 0 : 1], options: shuffle([it, ...o].map((x) => x[back ? 0 : 1])), why: `Wörtlich: ${it[2]}`, say: it[0] };
  }
  const r = HIGH[group]?.pick[i]; return r ? { key, type: 'pick', ro: r[0], de: r[1], answer: r[2], options: shuffle(r.slice(2, 5)), why: r[5] } : null;
}
const step = (o, ok, day, first = 1) => { const b = ok ? Math.min(WORD_DAYS.length - 1, o ? (o.due <= day ? o.b + 1 : o.b) : first) : Math.max(0, (o?.b || 0) - 2); return ok && o && o.due > day ? o : { b, due: ok ? addDays(day, WORD_DAYS[b]) : day }; };
function trackLong(st, src, key, ok, day) {
  const [, a, b] = key.split(':');
  if (src === 'd') st.more[a] = step(st.more[a], ok, day, 2); // gleich beim ersten Mal gewusst: zwei Stufen weiter
  else if (src === 'h') st.high[`${a}:${b}`] = step(st.high[`${a}:${b}`], ok, day);
  else { const i = sentAt.get(a); if (ok) st.sent[i36(a)] = 1; else st.sent[i36(a)] = addDays(day, 2); if (i !== undefined) st.pos = Math.min(big.sents.length, Math.max(0, startPos(st) + (ok ? 8 : -16))); }
}
const i36 = (t) => { let h = 5381; for (const c of t) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const startPos = (st) => st.pos ?? Math.round((st.open / UNITS.length) * big.sents.length * 0.6);
const S_MODES = ['build', 'gap', 'listen', 'dict', 'build', 'gap'];
export function sentKeys(st, n, day = dayKey()) {
  const at = startPos(st); const left = big.sents.map((s, i) => [s[0], i, st.sent[i36(s[0])]]).filter((x) => x[2] !== 1);
  const due = shuffle(left.filter((x) => x[2] && x[2] <= day)).slice(0, Math.ceil(n / 3));
  const neu = shuffle(left.filter((x) => !x[2]).sort((a, b) => Math.abs(a[1] - at) - Math.abs(b[1] - at)).slice(0, 120)).slice(0, n - due.length);
  return [...due, ...neu].map(([ro], k) => `t:${ro}:${S_MODES[(k + Math.floor(Math.random() * 6)) % 6]}`);
}
export const dueMore = (st, day = dayKey()) => Object.keys(st.more).filter((w) => st.more[w].due <= day && wordAt.has(w));
export function moreKeys(st, n, day = dayKey()) {
  const mode = (w) => { const b = st.more[w]?.b || 0; const pl = big.words[wordAt.get(w)][4]; return b === 0 ? 'pick' : b === 1 ? 'back' : b === 3 && pl ? 'pl' : 'type'; };
  const due = shuffle(dueMore(st, day)).slice(0, Math.ceil(n * 0.6));
  const neu = shuffle(big.words.filter((w) => !st.more[w[0]]).slice(0, 30)).slice(0, n - due.length).map((w) => w[0]);
  return [...due, ...neu].map((w) => `d:${w}:${mode(w)}`);
}
const HIGH_ALL = [...Object.entries(HIGH).flatMap(([g, x]) => x.pick.map((_, i) => `${g}:${i}`)), ...IDIOMS.map((_, i) => `idi:${i}`)];
export function highKeys(st, n, day = dayKey()) {
  const due = shuffle(HIGH_ALL.filter((k) => st.high[k]?.due <= day)).slice(0, Math.ceil(n / 2)); const neu = shuffle(HIGH_ALL.filter((k) => !st.high[k])).slice(0, n - due.length);
  return [...due, ...neu].map((k) => `h:${k}${k.startsWith('idi') ? (Math.random() < 0.5 ? ':mean' : ':say') : ''}`);
}
// Eine Runde: Wörter, ganze Sätze, frisch gebaute Grammatik, ab Linie 2 auch Feinschliff
export function openKeys(st) {
  const fine = st.open >= 6 || Object.keys(st.high).length > 0 ? 3 : 0; const g = ['pres', 'perf', 'plural', 'art', 'gen', 'adj', 'sj', 'cond', 'refl', 'dat', 'pron', 'al', 'dem', 'impf'].filter(canMake);
  return shuffle([...moreKeys(st, 6), ...sentKeys(st, 6), ...shuffle(g).slice(0, 3).flatMap((id) => freshKeys(st, id, 1)), ...highKeys(st, fine)]);
}
const solidIn = (o) => Object.values(o).filter((x) => x.b >= SOLID).length;
// Grobe Einschätzung nach Wörtern, Grammatik, Sätzen und Feinschliff. Kein Zertifikat.
export const STAGES = [['A2', 'Überleben', 250, 4, 100, 0], ['B1', 'Alltag', 700, 10, 400, 0], ['B2', 'Mitreden', 1700, 16, 1200, 40], ['C1', 'Sicher in fast allem', 3200, 20, 2800, 120], ['C2', 'Fast wie von dort', 4500, 22, 5000, 170]];
export function stage(st, day = dayKey()) {
  const have = [solidWords(st, day) + solidIn(st.more), Object.entries(st.skill).filter(([id, s]) => s.n >= 12 && s.p >= 0.85 && id !== 'vocab').length, Object.values(st.sent).filter((x) => x === 1).length, solidIn(st.high)];
  const i = STAGES.findIndex((s) => have.some((h, k) => h < s[k + 2])); const at = i < 0 ? STAGES.length : i; const next = STAGES[Math.min(at, STAGES.length - 1)];
  return { at, now: at ? STAGES[at - 1] : null, next: i < 0 ? null : next, parts: [['Wörter, die sitzen', 2], ['Grammatikthemen, die sitzen', 3], ['Ganze Sätze gelöst', 4], ['Feinschliff, der sitzt', 5]].map(([name, k]) => ({ name, n: Math.min(have[k - 2], next[k]), of: next[k] })).filter((p) => p.of) };
}

/* ---------- Auffrischen: Fenster gehen aus, wenn eine Lektion zu lange her ist ---------- */
const REV_DAYS = [3, 7, 14, 30, 60, 120];
export const isDim = (st, id, day = dayKey()) => !!st.stars[id] && st.rev[id]?.due <= day;
export const dimLessons = (st, day = dayKey()) => LESSONS.filter((l) => isDim(st, l.id, day));
function refresh(st, id, ok, day) {
  const r = st.rev[id];
  if (!ok) st.rev[id] = { n: Math.max(0, (r?.n || 0) - 1), due: addDays(day, 1) };
  else if (!r || r.due <= day) { const n = r ? Math.min(REV_DAYS.length - 1, r.n + 1) : 0; st.rev[id] = { n, due: addDays(day, REV_DAYS[n]) }; }
}
export const reviewKeys = (st, day = dayKey()) => dimLessons(st, day).sort((a, b) => (st.rev[a.id].due < st.rev[b.id].due ? -1 : 1)).slice(0, 3)
  .flatMap((l) => [...extra(st, l, 2), ...shuffle(l.x.map((_, i) => `${l.id}:x:${i}`)).slice(0, 3), `${l.id}:s:${Math.floor(Math.random() * l.s.length)}:build`]);

/* ---------- Das Ziel ---------- */
export function goal(st, day = dayKey()) {
  const parts = [
    ['Lektionen, die jetzt leuchten', LESSONS.filter((l) => st.stars[l.id] && !isDim(st, l.id, day)).length, LESSONS.length],
    ['Billettkontrollen', UNITS.filter((u) => st.bosses[u.id]).length, UNITS.length],
    ['Wörter, die sitzen', solidWords(st, day), Math.ceil(wordCount * 0.9)],
    ['Mutproben', UNITS.filter((u) => st.missions[u.id]).length, UNITS.length],
  ].map(([name, n, of]) => ({ name, n: Math.min(n, of), of }));
  return { parts, ready: parts.every((p) => p.n >= p.of), pct: st.final ? 100 : Math.floor(parts.reduce((s, p) => s + p.n / p.of, 0) / parts.length * 99) };
}
export const passMark = (kind, id) => kind === 'final' ? 0.9 : kind === 'boss' ? LINES[lineOf(UNITS.find((u) => u.id === id))].pass : 0;
export function doMission(st, id) {
  if (st.missions[id] || !MISSIONS[id]) return;
  st.missions[id] = dayKey(); st.honey += 20; addXp(st, 25); newBadges(st);
}

export const starsFor = (acc) => acc >= 0.95 ? 3 : acc >= 0.8 ? 2 : 1;
export const unlocked = (st, l) => {
  const i = LESSONS.findIndex((x) => x.id === l.id);
  return UNITS.indexOf(l.unit) <= st.open || !!st.stars[LESSONS[i - 1]?.id];
};
export const level = (xp) => { const l = Math.floor(Math.sqrt(xp / 25)); return { n: l + 1, from: l * l * 25, to: (l + 1) ** 2 * 25 }; };

export const BADGES = [
  ['first', 'Erste Tatze', 'Erste Lektion geschafft', (s) => Object.keys(s.stars).length > 0],
  ['s3', 'Drangeblieben', '3 Tage Serie', (s) => s.streak >= 3],
  ['s7', 'Bärenstark', '7 Tage Serie', (s) => s.streak >= 7],
  ['s30', 'Kein Winterschlaf', '30 Tage Serie', (s) => s.streak >= 30],
  ['boss', 'Billett dabei', 'Erste Billettkontrolle bestanden', (s) => Object.keys(s.bosses).length > 0],
  ['doc', 'Gesund in Rumänien', 'Kontrolle am Sfântul Spiridon bestanden', (s) => s.bosses.u4],
  ['amt', 'Amtlich', 'Kontrolle am Palatul Roznovanu bestanden', (s) => s.bosses.u5],
  ['combo', 'Lauf des Lebens', '15 richtig am Stück', (s) => (s.counts.combo || 0) >= 15],
  ['speak', 'Plaudertasche', '50 Sätze nachgesprochen', (s) => (s.counts.speak || 0) >= 50],
  ['fixed', 'Aus Fehlern gelernt', '25 Fehler korrigiert', (s) => (s.counts.fixed || 0) >= 25],
  ['read', 'Leseratte', '5 Texte gelesen', (s) => (s.counts.read || 0) >= 5],
  ['all', 'Alle Fenster hell', 'Alle 24 Billettkontrollen bestanden', (s) => Object.keys(s.bosses).length >= UNITS.length],
  ['w100', 'Wortsammler', '100 Wörter sitzen', (s) => solidWords(s) >= 100],
  ['w500', 'Wandelndes Wörterbuch', '500 Wörter sitzen', (s) => solidWords(s) >= 500],
  ['m1', 'Mut gefasst', 'Erste Mutprobe gemacht', (s) => Object.keys(s.missions).length > 0],
  ['m12', 'Unter Leuten', '12 Mutproben gemacht', (s) => Object.keys(s.missions).length >= 12],
  ['call', 'Alo?', 'Erstes Telefonat geführt', (s) => s.counts.calls >= 1],
  ['call25', 'Dauerbesetzt', '25 Telefonate geführt', (s) => s.counts.calls >= 25],
  ['curse', 'Grosse Klappe', '40 Flüche erkannt', (s) => s.counts.curse >= 40],
  ['pairs', 'Goldohr', '200 Laute im Hörtest erkannt', (s) => s.counts.pairs >= 200],
  ['fresh', 'Nie dasselbe', '500 neue Aufgaben gelöst', (s) => s.counts.fresh >= 500],
  ['fresh5', 'Endlos', '5000 neue Aufgaben gelöst', (s) => s.counts.fresh >= 5000],
  ['podium', 'Treppchen', 'Eine Woche in den Top 3', (s) => s.counts.podium >= 1],
  ['chest', 'Schatzsucher', '10 Tagestruhen geöffnet', (s) => s.counts.chests >= 10],
  ['final', 'De-al casei', 'Abschlussprüfung bestanden', (s) => !!s.final],
];
export const newBadges = (st) => BADGES.filter((b) => !st.badges[b[0]] && b[3](st)).map((b) => { st.badges[b[0]] = dayKey(); st.honey += 20; return b; });

export function finish(st, { kind, id, right, total, combo, results = [] }, now = new Date()) {
  const acc = total ? right / total : 1;
  const won = acc >= passMark(kind, id);
  const base = right + (kind === 'lesson' ? 5 : 0) + (acc === 1 && total >= 5 ? 5 : 0) + (kind === 'boss' && won ? 15 : 0) + (kind === 'final' && won ? 100 : 0);
  const xp = addXp(st, base, now);
  const day = dayKey(now);
  bump(st, 'combo', combo, day);
  if (total) bump(st, 'rounds', 1, day);
  if (acc === 1 && total >= 5) bump(st, 'perfect', 1, day);
  let honey = 0;
  if (kind === 'lesson') { bump(st, 'lessons', 1, day); honey = st.stars[id] ? 2 : 10; st.stars[id] = Math.max(st.stars[id] || 0, starsFor(acc)); refresh(st, id, acc >= 0.8, day); }
  if (kind === 'review') for (const l of new Set(results.map((r) => r.key.split(':')[0]).filter((x) => lessonById[x]))) { const rs = results.filter((r) => r.key.startsWith(`${l}:`)); refresh(st, l, rs.filter((r) => r.ok).length / rs.length >= 0.75, day); }
  if (kind === 'final' && won && total) { honey = 200; st.final = day; }
  if (kind === 'boss' && won) { honey = st.bosses[id] ? 5 : 30; st.bosses[id] = true; st.open = Math.max(st.open, Math.min(UNITS.length - 1, UNITS.findIndex((u) => u.id === id) + 1)); }
  st.honey += honey;
  return { xp, honey, acc, won, badges: newBadges(st) };
}

/* ---------- Lückenquiz aus beliebigem Text ---------- */
export function cloze(text, n = 5) {
  const parts = text.split(/([\p{L}]+(?:[-’'][\p{L}]+)*)/u);
  const idx = parts.map((w, i) => i).filter((i) => i % 2 && i > 4 && parts[i].length > 3 && parts[i][0] === parts[i][0].toLowerCase());
  const picked = [];
  for (const i of shuffle(idx)) if (picked.length < n && picked.every((p) => Math.abs(p - i) > 6 && parts[p] !== parts[i])) picked.push(i);
  return { parts, blanks: picked.sort((a, b) => a - b), bank: shuffle(picked.map((i) => parts[i])) };
}
