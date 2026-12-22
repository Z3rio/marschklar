import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALPHABETS, spell } from '../src/signal/alphabets.ts';
import { decodeMorse, encodeMorse, isOnAt, looksLikeMorse, MORSE, morsePulses, morseWav } from '../src/signal/morse.ts';

test('the alphabets are complete', () => {
  const keys = (id: 'sv' | 'nato') => Object.keys(ALPHABETS[id].words).sort((a, b) => a.localeCompare(b, 'sv')).join('');
  assert.equal(keys('sv'), '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ');
  assert.equal(keys('nato'), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.equal(ALPHABETS.sv.words.C, 'Cesar');
});

test('spelling', () => {
  assert.deepEqual(spell('r 7', 'sv').map((s) => s.word), ['Rudolf', 'Sju']);
  assert.deepEqual(spell('Å', 'nato'), [{ character: 'Å', word: null }]);
  assert.equal(spell('A\u030A', 'sv')[0]!.word, 'Åke'); // decomposed Å
});

test('morse goes both ways', () => {
  assert.equal(encodeMorse('SOS nu').code, '... --- ... / -. ..-');
  assert.deepEqual(encodeMorse('a€b'), { code: '.- -...', skipped: ['€'] });
  assert.equal(encodeMorse('').code, '');
  const all = Object.keys(MORSE).join('');
  assert.equal(decodeMorse(encodeMorse(all).code), all);
  assert.equal(new Set(Object.values(MORSE)).size, Object.keys(MORSE).length);
  assert.equal(decodeMorse('··· ––– ···'), 'SOS');
  assert.equal(decodeMorse('… —- …'), 'SOS'); // as typed on an iPhone
  assert.ok(looksLikeMorse('… —- …'));
  assert.equal(decodeMorse('... ......... ...'), 'S\uFFFDS');
  assert.ok(looksLikeMorse('... ---') && !looksLikeMorse('hej-då') && !looksLikeMorse('  '));
});

test('PARIS is exactly 50 units, which defines words per minute', () => {
  const seconds = morsePulses(encodeMorse('PARIS PARIS').code, 20).reduce((t, p) => t + p.seconds, 0);
  assert.ok(Math.abs(seconds - (43 + 7 + 43) * 0.06) < 1e-9);
});

test('the sound file matches the pulses', () => {
  const pulses = morsePulses('.-', 12);
  assert.deepEqual([0.05, 0.15, 0.25, 0.6].map((t) => isOnAt(pulses, t)), [true, false, true, false]);
  const wav = morseWav(pulses);
  const samples = new Int16Array(wav.buffer, 44);
  assert.equal(new DataView(wav.buffer).getUint32(40, true), wav.length - 44);
  const peak = (from: number, to: number) => Math.max(...samples.slice(from * 16000, to * 16000));
  assert.ok(peak(0.02, 0.08) > 15000 && peak(0.11, 0.19) === 0 && peak(0.22, 0.48) > 15000);
});
