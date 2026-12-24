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
    [FONT.regular]: require('../../assets/fonts/SchibstedGrotesk-400.ttf'),
    [FONT.medium]: require('../../assets/fonts/SchibstedGrotesk-500.ttf'),
    [FONT.semibold]: require('../../assets/fonts/SchibstedGrotesk-600.ttf'),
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
        <Stack.Screen name="pass" />
        <Stack.Screen name="program/[id]" />
        <Stack.Screen name="krav" />
        <Stack.Screen name="inryck" />
        <Stack.Screen name="atlet" />
        <Stack.Screen name="takt" />
        <Stack.Screen name="bogdan" />
        <Stack.Screen name="sok" options={{ animation: 'fade' }} />
        <Stack.Screen name="dag" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="kor" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="quiz" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="mal" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="resultat" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="installningar" />
        <Stack.Screen name="grad" />
        <Stack.Screen name="tecken" />
        <Stack.Screen name="lage" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="prov" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="cykel" />
        <Stack.Screen name="isokai" />
        <Stack.Screen name="syn" />
        <Stack.Screen name="farg" />
        <Stack.Screen name="horsel" />
        <Stack.Screen name="samtal" />
        <Stack.Screen name="simultan" />
        <Stack.Screen name="utbildningar" />
        <Stack.Screen name="utbildning" />
        <Stack.Screen name="dagen" />
        <Stack.Screen name="framsteg" />
        <Stack.Screen name="dagar" />
        <Stack.Screen name="ordna" options={{ animation: 'fade' }} />
      </Stack>
    </ThemeProvider>
  );
}
