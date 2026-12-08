import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import { around, fitting, sentences, where } from '../src/translate.js';
import { bases } from '../src/dict.js';

test('40 Wörter lassen sich an einem Tag abschliessen', () => {
  const s = E.fresh ? E.fresh() : { words: {} }; const day = '2026-12-08'; let n = 0; const u = E.LESSONS[0].unit.id;
  while (E.wordShare(s, u) < 1 && n++ < 12) for (const k of E.wordKeys(s, u, day)) E.trackAnswer(s, E.exercise(k), true, day);
  assert.ok(n <= 8, `${n} Runden`); assert.equal(E.unitWords(s, u, day).learned, 40); assert.equal(E.unitWords(s, u, day).solid, 0);
});
test('Sätze trennen und Bedeutung im Satz finden', () => {
  assert.equal(sentences('Biserica Sf. Ilie a fost ridicată în sec. XVII. Azi este muzeu. Are 3 turnuri.').length, 3);
  assert.equal(fitting(['Gürtelrose', 'Zone', 'Gegend'], 'Die Gegend ist bekannt für die Luftfahrtindustrie.'), 'Gegend');
  assert.equal(fitting(['Gürtelrose'], 'Die Stadt ist alt.'), null);
});

test('Dunărea wird keine Düne, aeronautice bleibt aeronautic', () => {
  assert.ok(!bases('dunărea').includes('dună')); assert.ok(bases('aeronautice').includes('aeronautic')); assert.ok(bases('aeronautică').includes('aeronautic')); assert.ok(bases('navigațiunii').includes('navigațiune'));
});
test('Nur die Wörter rundherum', () => {
  const de = 'Die Donau ist nach der Wolga der zweitlängste Fluss Europas, und sie fliesst durch zehn Länder bis ins Schwarze Meer.';
  assert.equal(around(de, where('Fluss', de), 4), 'nach der Wolga der zweitlängste Fluss Europas'.split(' ').slice(1).join(' '));
  assert.equal(around('Un râu mic.', 3), 'Un râu mic.');
});
test('Namen werden nie abgefragt', () => {
  const l = { n: 5, b: 0, due: '2026-01-01', de: 'heiraten' }; assert.deepEqual(E.dueMine({ looked: { maria: { ...l, keep: true }, pod: l } }, '2026-12-08'), ['pod']);
});
