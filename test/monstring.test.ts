import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAGEN_SOURCES, PACK, STEPS } from '../src/monstring/dagen.ts';
import { capacity, secondsTo, startWatt, wattAt, wattFor } from '../src/monstring/fysik.ts';
import { conversation, followUp, leftOut, QUESTIONS, THEMES } from '../src/monstring/samtal.ts';
import { letterMm, letters, plate, PLATES, toneWav } from '../src/monstring/sinnen.ts';
import { asks, line, verdict } from '../src/monstring/simultan.ts';
import { addDual, addRound, EMPTY, parseState, weakest } from '../src/store/state.ts';

test('the bicycle test follows the published table and protocol', () => {
  // The document's examples for capacity 5 are 216 W at 65 kg and 265 W at 90 kg. We round up, so that the load is enough.
  assert.equal(wattFor(5, 65), 216);
  assert.equal(wattFor(5, 90), 266);
  for (const kg of [45, 60, 75, 100]) for (const l of [4, 5, 6, 7, 8, 9]) {
    assert.equal(capacity(wattFor(l, kg), kg), l);
    assert.equal(capacity(wattFor(l, kg) - 1, kg), l === 4 ? 3 : l - 1);
  }
  assert.deepEqual([50, 60, 70, 80].map((kg) => startWatt(kg, 'ibland')), [75, 100, 125, 150]);
  assert.equal(startWatt(50, 'sallan'), 75);
  assert.equal(startWatt(80, 'ofta'), 150);
  assert.equal(wattAt(125, 299), 125);
  assert.equal(wattAt(125, 360), 150);
  assert.equal(wattAt(125, secondsTo(125, 200)), 200);
});

test('the conversation takes one question from every theme, and asks for what was missing', () => {
  const list = conversation();
  assert.deepEqual(list.map((q) => q.theme), THEMES);
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length);
  for (const q of QUESTIONS) {
    const all = Object.keys(q.follow) as Parameters<typeof followUp>[1][number][];
    assert.ok(all.length >= 2, q.id);
    assert.equal(followUp(q, all), null);
    assert.equal(followUp(q, []), all[0]);
  }
  const q = QUESTIONS[0]!;
  assert.equal(leftOut([{ q, said: Object.keys(q.follow) as never }]).length, 0);
  assert.equal(leftOut([{ q, said: [] }]).length, Object.keys(q.follow).length);
});

test('a letter for 1.0 at three metres is 4.4 millimetres high', () => {
  assert.ok(Math.abs(letterMm(1) - 4.363) < 0.01);
  assert.ok(Math.abs(letterMm(0.1) - 43.63) < 0.1);
  assert.equal(new Set(letters(5)).size, 5);
});

test('a plate is full of dots that never overlap, and offers its number once', () => {
  for (let i = 0; i < PLATES; i++) {
    const p = plate(i);
    assert.ok(p.dots.length > 300, `${p.dots.length} dots`);
    assert.equal(new Set(p.options).size, 4);
    assert.ok(p.options.includes(p.number!));
    p.dots.forEach((a, k) => p.dots.slice(k + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r)));
  }
});

test('a tone sounds in one ear only', () => {
  const wav = new Int16Array(toneWav(1000, 0.4, 'hoger').slice(44).buffer);
  const peak = (ear: number) => wav.reduce((m, v, i) => (i % 2 === ear ? Math.max(m, Math.abs(v)) : m), 0);
  assert.equal(peak(0), 0);
  assert.ok(peak(1) > 12000 && peak(1) <= 12800);
});

test('I-prov rounds are kept, and point out the weakest part', () => {
  let s = addRound(EMPTY, 'synonymer', 8, 10, '2026-12-23');
  s = addRound(s, 'klipp', 4, 10, '2026-12-23');
  assert.equal(weakest(s), null);
  s = addRound(s, 'vikning', 9, 10, '2026-12-23');
  assert.equal(weakest(s), 'klipp');
  assert.deepEqual(parseState(JSON.stringify(s)).iprov, s.iprov);
  assert.deepEqual(parseState(JSON.stringify({ ...s, iprov: { klipp: [{ v: 900, d: 'x' }], annat: [{ v: 1, d: '2026-12-23' }] } })).iprov, {});
});

test('the day links to real pages, and every thing to pack has its own id', () => {
  const ids = PACK.flatMap((l) => l.items.map(([id]) => id));
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => id.startsWith('m-')));
  assert.ok(STEPS.every((s) => !s.href === !s.go));
  assert.ok(DAGEN_SOURCES.every((s) => s.url.startsWith('https://')));
});

test('the dual-task round has clear lines, answerable questions and numbers that come back', () => {
  let seed = 7;
  const r = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = 0; i < 200; i++) {
    const marks = line(r);
    const odd = marks.filter((m) => m.odd);
    assert.equal(marks.length, 6);
    assert.ok(odd.length <= 2);
    const usual = marks.find((m) => !m.odd)!.turn;
    assert.ok(marks.every((m) => m.odd !== (m.turn === usual)));
  }
  const list = asks(r, 60);
  assert.equal(list.length, 60);
  let kept: string | null = null;
  for (const a of list) {
    if (a.kind === 'minns') { assert.equal(kept, null); kept = a.text.replace('Kom ihåg ', ''); continue; }
    assert.ok(a.options.includes(a.right), a.text);
    assert.equal(new Set(a.options).size, a.options.length, a.text);
    if (a.kind === 'aterge') { assert.equal(a.right, kept); kept = null; }
  }
  assert.equal(kept, null);
  assert.ok(list.some((a) => a.kind === 'aterge'));
  const s = addDual(EMPTY, 14, 80, '2026-12-24');
  assert.deepEqual(parseState(JSON.stringify(s)).dual, [{ n: 14, v: 80, d: '2026-12-24' }]);
  assert.deepEqual(parseState(JSON.stringify({ ...EMPTY, dual: [{ n: 1.5, v: 80, d: '2026-12-24' }, { n: 3, v: 180, d: '2026-12-24' }, null] })).dual, []);
  assert.deepEqual(parseState('{}').dual, []);
  assert.match(verdict({ lines: 3, slips: 0, right: 9, asked: 10, kept: 1, toKeep: 1 }), /stannade/);
  assert.match(verdict({ lines: 20, slips: 0, right: 10, asked: 10, kept: 2, toKeep: 2 }), /båda uppgifterna i gång/);
});
