import type { Source } from './alphabets.ts';

export const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
  K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', Å: '.--.-', Ä: '.-.-', Ö: '---.',
  '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...',
  '8': '---..', '9': '----.', '0': '-----', '.': '.-.-.-', ',': '--..--', '?': '..--..', '/': '-..-.', '-': '-....-',
};

export const MORSE_SOURCE: Source = {
  title: 'ITU-R M.1677-1, International Morse code',
  where: 'Bilaga 1. Å, Ä och Ö är svenska tillägg och ingår inte i standarden.',
  date: 'Oktober 2009',
  url: 'https://www.itu.int/rec/R-REC-M.1677-1-200910-I/',
};

const FROM_MORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

/** Letters are separated by a space and words by " / ". Unknown characters are left out and reported. */
export function encodeMorse(text: string): { code: string; skipped: string[] } {
  const skipped = new Set<string>();
  const words = text.normalize('NFC').toUpperCase().trim().split(/\s+/);
  const code = words
    .map((word) =>
      [...word].flatMap((c) => {
        if (!MORSE[c]) skipped.add(c);
        return MORSE[c] ?? [];
      }).join(' '),
    )
    .filter(Boolean)
    .join(' / ');
  return { code, skipped: [...skipped] };
}

/** Signs that do not exist become U+FFFD so they stand out. */
export function decodeMorse(code: string): string {
  return code
    // iPhone keyboards replace "..." and "--" with single characters while typing.
    .replace(/…/g, '...')
    .replace(/—/g, '--')
    .replace(/[·•∙]/g, '.')
    .replace(/[–−_]/g, '-')
    .trim()
    .split(/\s*[/|]\s*|\s{3,}|\n+/)
    .map((word) => word.split(/\s+/).filter(Boolean).map((sign) => FROM_MORSE[sign] ?? '\uFFFD').join(''))
    .filter(Boolean)
    .join(' ');
}

export const looksLikeMorse = (text: string) => /[^\s/|]/.test(text) && /^[\s./|\-·•∙…–—−_]+$/.test(text);

export type Pulse = { on: boolean; seconds: number };

/** Standard timing: a dot is 1.2 / wpm seconds, a dash three, gaps one, three and seven. */
export function morsePulses(code: string, wpm: number): Pulse[] {
  const dot = 1.2 / wpm;
  const pulses: Pulse[] = [];
  code.split(' / ').forEach((word, w) => {
    if (w) pulses.push({ on: false, seconds: 7 * dot });
    word.split(' ').forEach((sign, s) => {
      if (s) pulses.push({ on: false, seconds: 3 * dot });
      [...sign].forEach((mark, m) => {
        if (m) pulses.push({ on: false, seconds: dot });
        pulses.push({ on: true, seconds: mark === '-' ? 3 * dot : dot });
      });
    });
  });
  return pulses;
}

export const isOnAt = (pulses: Pulse[], time: number) => {
  let end = 0;
  for (const p of pulses) {
    end += p.seconds;
    if (time < end) return p.on;
  }
  return false;
};

/** A 16-bit mono WAV file with a 600 Hz tone and soft edges, so the keying does not click. */
export function morseWav(pulses: Pulse[], rate = 16000): Uint8Array {
  const tail = 0.15;
  const samples = Math.ceil((pulses.reduce((t, p) => t + p.seconds, 0) + tail) * rate);
  const bytes = new Uint8Array(44 + samples * 2);
  const view = new DataView(bytes.buffer);
  const ascii = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  ascii(0, 'RIFF');
  view.setUint32(4, 36 + samples * 2, true);
  ascii(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, 'data');
  view.setUint32(40, samples * 2, true);
  const edge = 0.005 * rate;
  let start = 0;
  for (const p of pulses) {
    const end = start + p.seconds * rate;
    if (p.on) {
      for (let i = Math.ceil(start); i < end; i++) {
        const level = Math.min(1, (i - start) / edge, (end - i) / edge);
        view.setInt16(44 + i * 2, Math.sin((2 * Math.PI * 600 * i) / rate) * level * 20000, true);
      }
    }
    start = end;
  }
  return bytes;
}
