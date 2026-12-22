import '../privacy/noNetwork';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { FONT, useDark, useTone } from '../ui/theme';

SplashScreen.preventAutoHideAsync();
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  const c = useTone('papper');
  const dark = useDark();
  const [loaded, error] = useFonts({
    [FONT.regular]: require('../../assets/fonts/SofiaSans-Regular.ttf'),
    [FONT.semibold]: require('../../assets/fonts/SofiaSans-SemiBold.ttf'),
    [FONT.bold]: require('../../assets/fonts/SofiaSans-ExtraBold.ttf'),
    [FONT.condensed]: require('../../assets/fonts/SofiaSansExtraCondensed-ExtraBold.ttf'),
  });
  const ready = loaded || !!error;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, primary: c.mark, background: c.paper, card: c.paper, text: c.ink, border: c.line } }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="pass" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="quiz" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="mal" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="resultat" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="installningar" />
      </Stack>
    </ThemeProvider>
  );
}
