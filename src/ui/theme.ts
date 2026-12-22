import { useColorScheme } from 'react-native';

const light = {
  paper: '#ffffff',
  sunken: '#edf3f0',
  ink: '#14241f',
  muted: '#50615a',
  line: '#dde5e1',
  spruce: '#17362e',
  onSpruce: '#ffffff',
  field: '#17362e',
  grid: '#7fa093',
  mark: '#c2421f',
  error: '#8f2a1f',
  tab: '#17362e',
};
const dark: typeof light = {
  paper: '#0d1714',
  sunken: '#15241f',
  ink: '#eaf2ee',
  muted: '#9db1a8',
  line: '#22342e',
  spruce: '#d5e8de',
  onSpruce: '#0f2a22',
  field: '#6f8f83',
  grid: '#446257',
  mark: '#ff7f5c',
  error: '#ff9d87',
  tab: '#d5e8de',
};
export type Colors = typeof light;
export const useDark = () => useColorScheme() === 'dark';
export const useColors = (): Colors => (useDark() ? dark : light);

/** The learning section is lingonberry instead of spruce. */
export const HERO = { spruce: '#17362e', lingon: '#5c1a14' } as const;

export const FONT = {
  regular: 'FamiljenGrotesk-Regular',
  medium: 'FamiljenGrotesk-Medium',
  semibold: 'FamiljenGrotesk-SemiBold',
  bold: 'FamiljenGrotesk-Bold',
} as const;
export const GUTTER = 20;
