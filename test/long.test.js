import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../src/engine.js';
import { CALLS } from '../src/content/calls.js';
import { CURSE } from '../src/content/curse.js';
import { HIGH, IDIOMS } from '../src/content/high.js';
import { canMake, generated, trainable } from '../src/skills.js';
import { sky, sunAt } from '../src/sky.js';

const more = JSON.parse(fs.readFileSync('public/dict/more.json', 'utf8')); E.linkMore(more);
const solve = (ex) => (ex.type === 'pick' ? ex.answer : ex.type === 'listen' ? ex.de : ex.type === 'gap' ? ex.answer.split('|')[0] : ex.type === 'err' ? ex.wrong : E.tokens(ex.ro));
const check = (k) => {
  const ex = E.exercise(k); assert.ok(ex, k); assert.ok(E.grade(ex, solve(ex)).ok, k);
  if (ex.options) { assert.ok(ex.options.length >= 2, k); assert.equal(new Set(ex.options).size, ex.options.length, `${k} doppelte Auswahl`); }
  if (ex.bank) E.tokens(ex.ro).forEach((t) => assert.ok(ex.bank.includes(t), k));
  return ex;
};

test('Telefon: jede Beispielantwort passt zu ihrem Schritt', () => {
  for (const c of CALLS) c.steps.forEach((s, i) => s.help.forEach(([ro]) => assert.ok(s.any || s.on.some((o) => o[0].test(E.plain(ro).replace(/-/g, ' '))), `${c.id} ${i} ${ro}`)));
});
test('Fluchkurs, Feinschliff und Redewendungen sind lösbar', () => {
  for (const g of CURSE) g.i.forEach((_, i) => { check(`f:${g.id}:${i}:mean`); check(`f:${g.id}:${i}:say`); });
  for (const [g, x] of Object.entries(HIGH)) x.pick.forEach((r, i) => { assert.equal(r.length, 6, r[0]); assert.equal(r[0].split('___').length, 2, r[0]); check(`h:${g}:${i}`); });
  IDIOMS.forEach((r, i) => { assert.equal(r.length, 3, r[0]); check(`h:idi:${i}:mean`); check(`h:idi:${i}:say`); });
});
test('Offene Strecke: alle Wörter und Sätze in jeder Form lösbar', () => {
  assert.doesNotMatch(JSON.stringify(more), /[şţß]/);
  for (const w of more.words) for (const m of ['pick', 'back', 'type', ...(w[4] ? ['pl'] : [])]) check(`d:${w[0]}:${m}`);
  for (const s of more.sents) for (const m of ['build', 'gap', 'listen', 'dict']) check(`t:${s[0]}:${m}`);
});
test('Generatoren: lösbar', () => { for (const s of trainable) for (let i = 0; i < 300; i++) { const ex = generated(s.id, i * 7919); assert.ok(E.grade(ex, solve(ex)).ok, ex.key); } });
test('60 Tage je drei Runden: kein gelöster Satz kommt wieder', () => {
  const s = E.fresh(); s.open = 8; const seen = new Set();
  for (let d = 0; d < 60; d++) { const day = E.addDays('2027-01-01', d); for (let r = 0; r < 3; r++) { const keys = E.openKeys(s); assert.ok(keys.length >= 14); for (const k of keys) { const ex = E.exercise(k); if ('tg'.includes(k[0])) { const id = k[0] === 't' ? k.split(':')[1] : ex.ro + ex.answer + ex.de; assert.ok(!seen.has(id), `Wiederholung ${k}`); seen.add(id); } E.trackAnswer(s, { ...ex, key: k }, true, day); } } }
  assert.ok(seen.size > 1400); assert.ok(JSON.stringify(s).length < 400000);
});
test('Lektion beim zweiten Mal anders, Fehler bringt gleiche Regel', () => {
  const s = E.fresh(); const l = E.LESSONS[0]; const a = E.lessonKeys(l, s); s.stars[l.id] = 2; const b = E.lessonKeys(l, s);
  assert.ok(canMake('art')); assert.ok(b.filter((k) => !a.includes(k)).length >= 6); b.filter((k) => !E.isSpeak(k)).forEach(check);
});
test('Belohnungen gibt es nur einmal', () => {
  const s = E.fresh(); const now = new Date(2026, 11, 8, 12); const day = '2026-12-08'; assert.equal(E.openChest(s, now), null);
  for (const id of E.questIds(day)) E.bump(s, id, E.QUESTS[id][1], day);
  assert.ok(E.openChest(s, now).honey >= 30); assert.equal(E.openChest(s, now), null);
  s.weekXp = 260; assert.equal(E.takeWeek(s, 1), 40); assert.equal(E.takeWeek(s, 1), 0); assert.equal(E.takeWeek(s, 2), 0);
  s.xp = 2500; assert.ok(E.takeLevels(s) > 0); assert.equal(E.takeLevels(s), 0);
});
test('Zürcher Sonne: Mittag hell, Mitternacht dunkel', () => {
  assert.ok(Math.abs(sunAt(new Date('2026-12-08T15:35Z')).alt + 0.8) < 0.5);
  assert.equal(sky(sunAt(new Date('2026-06-21T11:00Z')).alt).light, 1); assert.equal(sky(sunAt(new Date('2026-12-08T23:00Z')).alt).light, 0);
});
