import { Stack } from 'expo-router';
import { FONT, useColors } from './theme';

/** Native stack: the system back button and the edge swipe work as people expect. */
export function SectionStack({ title }: { title: string }) {
  const c = useColors();
  return (
    <Stack
      screenOptions={{
        title: '',
        headerTintColor: c.tab,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: c.paper },
        headerBackTitleStyle: { fontFamily: FONT.medium, fontSize: 17 },
        contentStyle: { backgroundColor: c.paper },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false, title }} />
    </Stack>
  );
}
