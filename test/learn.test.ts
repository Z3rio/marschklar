import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daily, DECKS, mastered, mixedRound, question, REMEMBERED, ROUND, round } from '../src/quiz/quiz.ts';
import { puzzle } from '../src/quiz/logic.ts';
import { describe, RANKS } from '../src/ranks/ranks.ts';
import { search } from '../src/search/search.ts';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('every question has four different answers and one that is right', () => {
  const r = seeded(7);
  for (const deck of REMEMBERED)
    for (const key of DECKS[deck].keys)
      for (let i = 0; i < 5; i++) {
        const q = question(deck, key, r);
        assert.equal(new Set(q.options.map((o) => o.text)).size, deck === 'avstand' ? 2 : 4, `${deck} ${key}: ${q.options.map((o) => o.text)}`);
        assert.ok(q.options[q.answer]);
      }
});
test('puzzles have one right answer and three different wrong ones', () => {
  const r = seeded(3);
  for (let i = 0; i < 5000; i++) {
    const p = puzzle(r);
    const all = [p.answer, ...p.wrong].map((x) => JSON.stringify(x));
    assert.equal(new Set(all).size, 4, JSON.stringify(p));
    if (p.kind === 'series') assert.ok(p.shown.length === 5 && Number.isInteger(p.answer));
  }
});
test('a round has twelve questions and starts with what is least known', () => {
  const known = Object.fromEntries(DECKS.sv.keys.slice(0, 20).map((k) => [`sv:${k}`, 3]));
  const qs = round('sv', known, seeded(5));
  assert.equal(qs.length, ROUND);
  assert.ok(qs.every((q) => !(q.key! in known)));
  assert.equal(mastered('sv', known), 20);
  assert.equal(round('logik', {}, seeded(5)).length, ROUND);
});
test('ranks have unique names and unique insignia', () => {
  assert.equal(RANKS.length, 26);
  assert.equal(new Set(RANKS.map((r) => r.name)).size, 26);
  assert.equal(new Set(RANKS.map((r) => JSON.stringify(r.marks))).size, 26);
  assert.equal(describe(RANKS.find((r) => r.id === 'ovlt')!), '1 krona, 2 stjärnor');
});
test('search answers directly and finds pages', () => {
  const titles = (q: string) => search(q).map((h) => h.title);
  assert.deepEqual(titles('r').slice(0, 3), ['Rudolf', 'Romeo', 'R']);
  assert.equal(titles('överste')[0], 'Överste');
  assert.equal(titles('overste')[0], 'Överste');
  assert.equal(titles('kapt')[0], 'Kapten');
  assert.ok(titles('flottiljamiral').includes('Brigadgeneral'));
  assert.equal(titles('... --- ...')[0], 'SOS');
  assert.equal(titles('47°')[0], 'Bäring 47°');
  assert.equal(titles('i-prov')[0], 'Synonymer');
  assert.ok(titles('röjdyk').includes('Röjdykare'));
  assert.equal(search('34V CL 33035 80767').length, 2);
  assert.equal(titles('Lisa vid bron')[0], 'Bokstavera Lisa vid bron');
  for (const q of ['', ' ', '-', '.', '°', '999999', '((', '\\', '🙂']) assert.doesNotThrow(() => search(q));
});
test('the daily five and the mixed round take one question from each subject', () => {
  for (let seed = 1; seed < 40; seed++) {
    const kinds = daily({}, seeded(seed)).map((q) => q.key?.split(':')[0] ?? 'logik');
    assert.equal(new Set(kinds).size, 5);
    assert.ok(kinds.includes('logik'));
  }
  assert.equal(new Set(mixedRound({}, seeded(3)).map((q) => q.key!.split(':')[0])).size, ROUND);
});
test('subjects you know well give way to the others in the daily five', () => {
  const known = Object.fromEntries(REMEMBERED.slice(0, 8).flatMap((d) => DECKS[d].keys.map((k) => [`${d}:${k}`, 3])));
  const kinds = daily(known, seeded(11)).map((q) => q.key?.split(':')[0]);
  assert.ok(kinds.filter((k) => k && (REMEMBERED.slice(0, 8) as string[]).includes(k)).length <= 1);
});
test('search finds the new subjects', () => {
  const titles = (q: string) => search(q).map((h) => h.title);
  assert.ok(titles('halt')[0]!.startsWith('Halt'));
  assert.equal(titles('7s')[0], '7S');
  assert.equal(titles('bataljon')[0], 'Bataljon');
  for (const [q, want] of [['lösen', 'Post och lösen'], ['stridsvärde', 'Stridsvärde'], ['folkrätt', 'Folkrätt'], ['vma', 'Larm och signaler'], ['klart slut', 'Klart slut'], ['vb', 'VB-överlämning'], ['givakt', 'Givakt']] as const)
    assert.ok(titles(q).includes(want), `${q}: ${titles(q)}`);
});
