import { UNITS, ACCENT, WORDS } from './content.js';
import { LINES, MISSIONS } from './content/goal.js';
import { VOCAB } from './content/words.js';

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

export const isSpeak = (k) => k.endsWith(':speak');
export function lessonKeys(l) {
  const x = l.x.map((_, i) => `${l.id}:x:${i}`);
  const offset = LESSONS.findIndex((y) => y.id === l.id);
  const s = l.s.map((_, i) => `${l.id}:s:${i}:${(lineOf(l.unit) > 1 ? S_HARD : S_TYPES)[(i + offset) % 4]}`);
  if (l.scene) l.s.forEach((_, i) => { const k = `${l.id}:s:${i}:speak`; if (!s.includes(k)) s.push(k); });
  const out = [];
  while (x.length || s.length) { if (x.length) out.push(x.shift()); if (s.length) out.push(s.shift()); }
  return out;
}
const typed = (list, n) => shuffle(list).slice(0, n).map((w) => `v:${w.ro}:type`);
export const bossKeys = (u) => shuffle([...(lineOf(u) ? typed(VOCAB[u.id], 8) : []), ...u.lessons.flatMap((l) => [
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
export function practiceKeys(kind, lessons) {
  const pool = lessons.length ? lessons : LESSONS.slice(0, 3);
  const s = (types) => shuffle(pool.flatMap((l) => l.s.map((_, i) => `${l.id}:s:${i}:${types[Math.floor(Math.random() * types.length)]}`)));
  const x = shuffle(pool.flatMap((l) => l.x.map((_, i) => `${l.id}:x:${i}`)));
  if (kind === 'listen') return s(['listen', 'dict']).slice(0, 10);
  if (kind === 'speak') return s(['speak']).slice(0, 8);
  if (kind === 'blitz') return x.filter((k) => exercise(k).type !== 'gap').slice(0, 40);
  return x.slice(0, 12);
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
  settings: { sound: true, audioOnly: false, mic: true, times: ['18:30'], inCalendar: '' },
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
  listen: ['Löse 5 Höraufgaben', 5], read: ['Lies 1 Text mit Quiz', 1],
};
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
  st.leagueNews = played ? { rank, from, to: st.league } : null;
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
export function trackAnswer(st, ex, ok, day = dayKey()) {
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
function trackWord(st, ro, ok, day) {
  const w = st.words[ro] || { b: 0, due: day };
  if (!ok) st.words[ro] = { b: Math.max(0, w.b - 2), due: day };
  else if (w.due <= day) { const b = Math.min(WORD_DAYS.length - 1, w.b + 1); st.words[ro] = { b, due: addDays(day, WORD_DAYS[b]) }; }
}
// Überfällige Wörter zählen erst nach dem Auffrischen wieder
export const solidWords = (st, day = dayKey()) => ALL_WORDS.filter((w) => st.words[w.ro]?.b >= SOLID && st.words[w.ro].due > day).length;
export const wordCount = ALL_WORDS.length;
export const dueWords = (st, day = dayKey(), list = ALL_WORDS) => list.filter((w) => st.words[w.ro]?.due <= day);
export function wordKeys(st, unitId, day = dayKey()) {
  const list = unitId ? VOCAB[unitId] : ALL_WORDS;
  let use = shuffle(dueWords(st, day, list));
  if (unitId) use = [...use, ...list.filter((w) => !st.words[w.ro])];
  if (!use.length && unitId) use = shuffle(list);
  return use.slice(0, 12).map((w) => { const b = st.words[w.ro]?.b || 0; return `v:${w.ro}:${b === 0 ? 'pick' : b === 2 && w.pl ? 'pl' : 'type'}`; });
}
// Anteil 0 bis 1: jede gefestigte Stufe zählt
export const wordShare = (st, unitId) => VOCAB[unitId].reduce((n, w) => n + Math.min(SOLID, st.words[w.ro]?.b || 0), 0) / (VOCAB[unitId].length * SOLID);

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
  .flatMap((l) => [...shuffle(l.x.map((_, i) => `${l.id}:x:${i}`)).slice(0, 3), `${l.id}:s:${Math.floor(Math.random() * l.s.length)}:build`]);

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
  if (kind === 'review') for (const l of new Set(results.map((r) => r.key.split(':')[0]))) { const rs = results.filter((r) => r.key.startsWith(`${l}:`)); refresh(st, l, rs.filter((r) => r.ok).length / rs.length >= 0.75, day); }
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
