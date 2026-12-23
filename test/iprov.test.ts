import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canBeSame, canLookLike, dice, fold, net, seen, SIGNS, type Cell, type Cube } from '../src/iprov/cube.ts';
import { PARTS, tasks } from '../src/iprov/iprov.ts';
import { cut, print } from '../src/iprov/paper.ts';
import { series } from '../src/iprov/series.ts';
import { WORDS } from '../src/iprov/words.ts';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('every word has five different answers, and none is the word itself', () => {
  for (const list of Object.values(WORDS)) {
    assert.equal(new Set(list.map((w) => w.word)).size, list.length);
    for (const w of list) {
      assert.equal(w.wrong.length, 4, w.word);
      assert.equal(new Set([w.word, w.right, ...w.wrong]).size, 6, w.word);
    }
  }
});
test('a number series never offers the right pair twice', () => {
  const r = seeded(5);
  for (let i = 0; i < 4000; i++) {
    const s = series(r);
    assert.equal(new Set([s.pair, ...s.wrong].map(String)).size, 5);
    assert.ok([...s.shown, ...s.pair].every((n) => Number.isInteger(n) && n >= 0));
  }
});
test('a net folds to a cube with six different sides, and neighbours end up where they should', () => {
  // A cross: the middle square is the front, with one square on each side and the back furthest down.
  const cells: Cell[] = ([[1, 1], [0, 1], [2, 1], [1, 0], [1, 2], [1, 3]] as const).map(([x, y], i) => ({ x, y, sign: SIGNS[i]!, turn: 0 }));
  const at = Object.fromEntries(fold(cells).map((s) => [String(s.n), s]));
  assert.equal(Object.keys(at).length, 6);
  assert.equal(at['0,0,1']!.sign, SIGNS[0]);
  assert.equal(at['-1,0,0']!.sign, SIGNS[1]);
  assert.equal(at['1,0,0']!.sign, SIGNS[2]);
  assert.equal(at['0,1,0']!.sign, SIGNS[3]);
  assert.equal(at['0,-1,0']!.sign, SIGNS[4]);
  assert.equal(at['0,0,-1']!.sign, SIGNS[5]);
  // The top side was above the front, so its upper edge now points away from us.
  assert.deepEqual(at['0,1,0']!.up, [0, 0, -1]);
});
test('exactly one of the cubes can be folded from the net', () => {
  const r = seeded(11);
  for (let i = 0; i < 300; i++) {
    const n = net(r);
    const cube = fold(n.net);
    assert.equal(new Set(cube.map((s) => String(s.n))).size, 6);
    assert.deepEqual(n.options.map((o) => canLookLike(cube, o)), n.options.map((_, k) => k === n.answer));
  }
});
test('the dice have one right answer, and all answers occur', () => {
  const r = seeded(23);
  const found = new Set<number>();
  for (let i = 0; i < 150; i++) {
    const { views, answer } = dice(r);
    const [a, b, c] = views as [Cube, Cube, Cube];
    const pairs = [canBeSame([a, b]), canBeSame([b, c]), canBeSame([a, c])];
    assert.deepEqual(pairs, answer === 3 ? [true, true, true] : [0, 1, 2].map((k) => k === answer));
    assert.equal(seen(a).length, 3);
    found.add(answer);
  }
  assert.equal(found.size, 5);
});
test('the cut sheets look different from each other, and unfold into every layer', () => {
  const r = seeded(31);
  for (let i = 0; i < 400; i++) {
    const c = cut(r);
    assert.equal(new Set(c.options.map(print)).size, 4);
    assert.equal(c.options[c.answer]!.length, c.cuts.length * 2 ** (c.steps.length - 1));
  }
});
test('every part gives as many tasks as asked for, each with a right answer', () => {
  const r = seeded(3);
  for (const p of PARTS) {
    const list = tasks(p.id, 10, r);
    assert.equal(list.length, 10, p.id);
    for (const t of list) assert.ok(t.options[t.answer] && t.why.length > 10);
  }
});
