import { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';

/**
 * The colours of an orienteering map: white forest, yellow fields, green thickets, blue water, black detail, and the
 * purple used to print a course on top. Everything on a ground takes its colours from that ground.
 */
type Ground = { paper: string; ink: string; button: string; onButton: string; mark: string };
const GROUNDS = {
  papper: {
    light: { paper: '#ffffff', ink: '#16181a', button: '#a8127f', onButton: '#ffffff', mark: '#a8127f' },
    dark: { paper: '#13191a', ink: '#eef2ee', button: '#ff7ddb', onButton: '#2b0320', mark: '#ff7ddb' },
  },
  aker: {
    light: { paper: '#ffc448', ink: '#16181a', button: '#16181a', onButton: '#ffffff', mark: '#8c0c69' },
    dark: { paper: '#3a2b08', ink: '#ffdb8f', button: '#ffc448', onButton: '#16181a', mark: '#ff9be3' },
  },
  skog: {
    light: { paper: '#96d284', ink: '#16181a', button: '#16181a', onButton: '#ffffff', mark: '#7d0a5e' },
    dark: { paper: '#153420', ink: '#c3efb7', button: '#96d284', onButton: '#16181a', mark: '#ff9be3' },
  },
  sjo: {
    light: { paper: '#7accf0', ink: '#16181a', button: '#16181a', onButton: '#ffffff', mark: '#7d0a5e' },
    dark: { paper: '#0d3044', ink: '#b5e4fa', button: '#7accf0', onButton: '#16181a', mark: '#ff9be3' },
  },
  lila: {
    light: { paper: '#a8127f', ink: '#ffffff', button: '#ffffff', onButton: '#7d0a5e', mark: '#ffc448' },
    dark: { paper: '#500b3e', ink: '#ffdcf4', button: '#ffdcf4', onButton: '#500b3e', mark: '#ffc448' },
  },
  natt: {
    light: { paper: '#16181a', ink: '#ffffff', button: '#ffc448', onButton: '#16181a', mark: '#ffc448' },
    dark: { paper: '#0a0d0e', ink: '#ffffff', button: '#ffc448', onButton: '#16181a', mark: '#ffc448' },
  },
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
    line: mix(g.ink, g.paper, 0.2),
    sunken: mix(g.ink, g.paper, 0.08),
    light: r * 0.3 + gr * 0.59 + b * 0.11 > 110,
  };
}

export const ToneContext = createContext<Tone>('papper');
export const useDark = () => useColorScheme() === 'dark';
export const useTone = (tone: Tone) => colors(tone, useDark());
export const useColors = (): Colors => colors(useContext(ToneContext), useDark());

export const FONT = {
  regular: 'SofiaSans-Regular',
  semibold: 'SofiaSans-SemiBold',
  bold: 'SofiaSans-ExtraBold',
  condensed: 'SofiaSansExtraCondensed-ExtraBold',
} as const;
export const GUTTER = 20;
