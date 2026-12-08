import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../src/engine.js';
import { calendar, resize } from '../src/remind.js';
import { UNITS, TEXTS } from '../src/content.js';
import { LINES, MISSIONS } from '../src/content/goal.js';
import { VOCAB } from '../src/content/words.js';

test('Inhalt: keine Cedilla, kein Eszett, jede Aufgabe lösbar', () => {
  for (const f of ['src/content.js', ...fs.readdirSync('src/content').map((x) => `src/content/${x}`)]) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /[şţŞŢß]/, f);
  for (const l of E.LESSONS) for (const k of [...E.lessonKeys(l), ...l.s.map((_, i) => `${l.id}:s:${i}:dict`)]) {
    const ex = E.exercise(k);
    assert.ok(ex, k);
    const v = { pick: ex.answer, listen: ex.de, gap: ex.answer?.split('|')[0], err: ex.wrong, build: E.tokens(ex.ro), dict: E.tokens(ex.ro) }[ex.type];
    assert.ok(E.grade(ex, v).ok, k);
    if (ex.type === 'err') assert.equal(E.clean(ex.ro).split(' ').filter((w) => w === E.clean(ex.wrong)).length, 1, k);
    if (ex.type === 'pick') assert.equal(new Set(ex.options).size, ex.options.length, k);
    if (ex.type === 'gap') assert.equal(ex.ro.split('___').length, 2, k);
    if (ex.type === 'gap') assert.ok(/ oder |^a /.test(ex.hint) || !E.clean(ex.hint).split(/[ +]+/).includes(E.clean(ex.answer)), `${k} verrät die Lösung: ${ex.hint}`);
    if (ex.options) assert.ok(ex.options.length >= 2, k);
    if (ex.bank) E.tokens(ex.ro).forEach((t) => assert.ok(ex.bank.includes(t)));
  }
});
test('Wörterbuch passt zum Text', () => {
  for (const t of TEXTS) { const w = E.clean(t.body).split(' '); for (const g in t.g) assert.ok(w.includes(E.clean(g)), `${t.id} ${g}`); }
});
test('Fehlende Akzente gelten als fast richtig', () => {
  const ex = E.exercise('u1a:x:3');
  assert.match(E.grade(ex, 'baiatul').note, /băiatul/);
  assert.equal(E.grade(ex, 'baiat').ok, false);
});
test('Serie, Schutz und Bruch', () => {
  const s = E.fresh();
  const d = (n, h = 0) => new Date(2026, 11, n, h, 30);
  E.addXp(s, 5, d(1, 23)); E.addXp(s, 5, d(2)); assert.equal(s.streak, 2);
  E.addXp(s, 5, d(4)); assert.equal(s.streak, 3); assert.equal(s.freezes, 0);
  assert.equal(E.shownStreak(s, '2026-12-06'), 0);
  E.addXp(s, 5, d(6)); assert.equal(s.streak, 1);
});
test('Fehlertraining: 4 Stufen, dann weg', () => {
  const s = E.fresh(); const ex = E.exercise('u1a:x:0');
  E.trackAnswer(s, ex, false, '2026-12-01');
  assert.equal(E.dueMistakes(s, '2026-12-01').length, 1);
  for (const day of ['2026-12-01', '2026-12-02', '2026-12-05', '2026-12-12']) E.trackAnswer(s, ex, true, day);
  assert.deepEqual(s.mistakes, {});
});
test('Liga: stabil pro Woche, Aufstieg', () => {
  const s = E.fresh(); s.week = '2026-11-30'; s.weekXp = 9999;
  const now = new Date(2026, 11, 3, 12);
  assert.deepEqual(E.leagueTable(s, now), E.leagueTable(s, now));
  E.rollover(s, new Date(2026, 11, 7, 1)); assert.equal(s.league, 1); assert.equal(s.week, '2026-12-07'); assert.equal(s.weekXp, 0);
});
test('Boss schaltet nächste Einheit frei, Einstufung', () => {
  const s = E.fresh();
  assert.equal(E.finish(s, { kind: 'boss', id: 'u2', right: 5, total: 12, combo: 1 }).won, false); assert.equal(s.open, 0);
  E.finish(s, { kind: 'boss', id: 'u2', right: 11, total: 12, combo: 9 }); assert.equal(s.open, 2);
  assert.ok(E.unlocked(s, E.LESSONS[6])); assert.ok(!E.unlocked(s, E.LESSONS[9]));
  const r = E.placementKeys().map((key) => ({ key, ok: !key.startsWith('u3') })); assert.equal(E.placementUnit(r), 2);
});
test('Lückenquiz', () => { for (const t of TEXTS) assert.ok(E.cloze(t.body).blanks.length >= 4); assert.equal(UNITS.length, 24); });
test('Aufbau: eindeutige Schlüssel, jede Station vollständig', () => {
  const dup = (a) => a.filter((x, i) => a.indexOf(x) !== i);
  assert.deepEqual(dup(E.LESSONS.map((l) => l.id)), []);
  assert.deepEqual(dup(E.LESSONS.flatMap((l) => l.s.map((s) => s[0]))), []);
  assert.deepEqual(dup(UNITS.map((u) => u.stop)), []);
  assert.deepEqual(dup(Object.values(VOCAB).flat().map((w) => w.ro)), []);
  assert.equal(LINES.length * 6, UNITS.length);
  for (const u of UNITS) {
    assert.ok(u.stop && u.skill && MISSIONS[u.id], u.id); assert.equal(u.lessons.length, 3, u.id);
    assert.equal(VOCAB[u.id].length, 40, `${u.id} ${VOCAB[u.id].length}`);
    assert.deepEqual(dup(VOCAB[u.id].map((w) => w.de.toLowerCase())), [], u.id);
    for (const w of VOCAB[u.id]) for (const t of ['pick', 'type', ...(w.pl ? ['pl'] : [])]) { const ex = E.exercise(`v:${w.ro}:${t}`); assert.ok(w.de && ex.answer && E.grade(ex, ex.answer).ok, w.ro); }
    for (const l of u.lessons) assert.ok(l.s.length >= 4 && l.x.length >= 3, l.id);
  }
});
test('Wort sitzt erst nach vier Tagen mit Abstand', () => {
  const s = E.fresh(); const ex = E.exercise('v:chirie:type');
  for (let i = 0; i < 6; i++) E.trackAnswer(s, ex, true, '2026-12-01');
  assert.equal(E.solidWords(s, '2026-12-01'), 0);
  for (const d of ['2026-12-02', '2026-12-05', '2026-12-12']) E.trackAnswer(s, ex, true, d);
  assert.equal(E.solidWords(s, '2026-12-12'), 1); assert.equal(E.solidWords(s, '2026-12-28'), 0);
  E.trackAnswer(s, ex, false, '2026-12-13'); assert.equal(E.solidWords(s, '2026-12-13'), 0);
  assert.ok(E.grade(E.exercise('v:a vopsi:type'), 'vopsi').ok);
});
test('Fenster gehen aus und kommen durch Auffrischen zurück', () => {
  const s = E.fresh(); const d = (n) => new Date(2026, 11, n, 12);
  E.finish(s, { kind: 'lesson', id: 'u1a', right: 9, total: 9, combo: 9 }, d(1));
  assert.ok(!E.isDim(s, 'u1a', '2026-12-03')); assert.ok(E.isDim(s, 'u1a', '2026-12-04'));
  const keys = E.reviewKeys(s, '2026-12-04'); assert.equal(keys.filter((k) => k.startsWith('u1a')).length, 4);
  E.finish(s, { kind: 'review', right: 4, total: 4, combo: 4, results: keys.map((key) => ({ key, ok: true })) }, d(4));
  assert.ok(!E.isDim(s, 'u1a', '2026-12-10')); assert.ok(E.isDim(s, 'u1a', '2026-12-11'));
});
test('Ziel: strenger in höheren Linien, Prüfung zählt ab 90 %, alter Spielstand bleibt', () => {
  const s = E.fresh();
  assert.equal(E.finish(s, { kind: 'boss', id: 'u24', right: 17, total: 20, combo: 1 }).won, false);
  assert.equal(E.bossKeys(UNITS[23]).length, 20); assert.equal(E.finalKeys().length, 40);
  for (const k of E.finalKeys()) assert.ok(E.exercise(k), k);
  assert.equal(E.goal(s).ready, false);
  E.finish(s, { kind: 'final', right: 35, total: 40, combo: 1 }); assert.equal(s.final, null);
  E.finish(s, { kind: 'final', right: 36, total: 40, combo: 1 }); assert.ok(s.final);
  const old = { ...E.fresh(), stars: { u1a: 3, u2a: 1 }, bosses: { u1: true }, open: 1 };
  assert.equal(E.dimLessons(old).length, 0); assert.equal(E.goal(old).parts[0].n, 2);
});
test('Erinnerungen: eigene Zeiten bleiben, Kalenderdatei stimmt, Runden zählen', () => {
  assert.deepEqual(resize(['07:10'], 2), ['07:10', '18:30']); assert.deepEqual(resize(['07:10', '18:30'], 1), ['07:10']);
  const ics = calendar(['18:30', '08:00', '08:00'], new Date(2026, 11, 31, 12, 0));
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 2); assert.equal(ics.match(/BEGIN:VALARM/g).length, 2);
  assert.match(ics, /DTSTART:20261231T183000\r\n/); assert.match(ics, /DTSTART:20270101T080000\r\n/);
  for (const l of ics.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75 && !l.includes('\n'), l);
  const s = E.fresh(); E.finish(s, { kind: 'words', right: 1, total: 3, combo: 1 }); assert.equal(E.today(s).n.rounds, 1);
});
