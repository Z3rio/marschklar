import '../privacy/noNetwork';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { FONT, useColors, useDark } from '../ui/theme';

SplashScreen.preventAutoHideAsync();
const ios = Platform.OS === 'ios';

export default function RootLayout() {
  const c = useColors();
  const dark = useDark();
  const [loaded, error] = useFonts({
    [FONT.regular]: require('../../assets/fonts/FamiljenGrotesk-Regular.ttf'),
    [FONT.medium]: require('../../assets/fonts/FamiljenGrotesk-Medium.ttf'),
    [FONT.semibold]: require('../../assets/fonts/FamiljenGrotesk-SemiBold.ttf'),
    [FONT.bold]: require('../../assets/fonts/FamiljenGrotesk-Bold.ttf'),
  });
  const ready = loaded || !!error;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  const base = dark ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, primary: c.tab, background: c.paper, card: c.paper, text: c.ink, border: c.line } };
  return (
    <ThemeProvider value={theme}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <NativeTabs
        tintColor={c.tab}
        backgroundColor={c.paper}
        indicatorColor={c.sunken}
        iconColor={{ default: c.muted, selected: c.tab }}
        labelStyle={{ default: { color: c.muted }, selected: { color: c.tab } }}
      >
        <NativeTabs.Trigger name="verktyg">
          <NativeTabs.Trigger.Label>Verktyg</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon {...(ios ? { sf: { default: 'safari', selected: 'safari.fill' } } : { src: require('../../assets/images/tab-verktyg.png') })} />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="lar">
          <NativeTabs.Trigger.Label>Lär</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon {...(ios ? { sf: { default: 'book', selected: 'book.fill' } } : { src: require('../../assets/images/tab-lar.png') })} />
        </NativeTabs.Trigger>
      </NativeTabs>
    </ThemeProvider>
  );
}
