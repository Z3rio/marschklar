import { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';

/**
 * Two kinds of light: snow and dusk. The colours come from the photographs, and rust is the last of the evening sky.
 * Everything on a ground takes its colours from that ground.
 */
type Ground = { paper: string; ink: string; button: string; onButton: string; mark: string };
const NIGHT: Ground = { paper: '#0e1518', ink: '#e9eef0', button: '#e9eef0', onButton: '#10181b', mark: '#eba57f' };
const SNOW: Ground = { paper: '#dbe6f2', ink: '#12202e', button: '#12202e', onButton: '#ffffff', mark: '#97401b' };
const CLOTH: Ground = { paper: '#4b553a', ink: '#f4f5ec', button: '#f4f5ec', onButton: '#262c1c', mark: '#dcc48a' };
const GROUNDS = {
  papper: { light: { paper: '#e8eceb', ink: '#141c1f', button: '#141c1f', onButton: '#ffffff', mark: '#97401b' }, dark: NIGHT },
  natt: { light: NIGHT, dark: NIGHT },
  is: { light: SNOW, dark: SNOW },
  tyg: { light: CLOTH, dark: CLOTH },
} satisfies Record<string, { light: Ground; dark: Ground }>;

export type Tone = keyof typeof GROUNDS;
export type Colors = Ground & { muted: string; line: string; sunken: string; light: boolean };

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** `part` of a over b, as an opaque colour. */
export function mix(a: string, b: string, part: number): string {
  const [x, y] = [channels(a), channels(b)];
  return `#${x.map((v, i) => Math.round(v * part + y[i]! * (1 - part)).toString(16).padStart(2, '0')).join('')}`;
}
function colors(tone: Tone, dark: boolean): Colors {
  const g: Ground = GROUNDS[tone][dark ? 'dark' : 'light'];
  const [r, gr, b] = channels(g.paper) as [number, number, number];
  return {
    ...g,
    muted: mix(g.ink, g.paper, 0.76),
    line: mix(g.ink, g.paper, 0.17),
    sunken: mix(g.ink, g.paper, 0.07),
    light: r * 0.3 + gr * 0.59 + b * 0.11 > 110,
  };
}

export const ToneContext = createContext<Tone>('papper');
export const useDark = () => useColorScheme() === 'dark';
export const useTone = (tone: Tone) => colors(tone, useDark());
export const useColors = (): Colors => colors(useContext(ToneContext), useDark());

export const FONT = { regular: 'SchibstedGrotesk-400', medium: 'SchibstedGrotesk-500', semibold: 'SchibstedGrotesk-600' } as const;
export const GUTTER = 24;
