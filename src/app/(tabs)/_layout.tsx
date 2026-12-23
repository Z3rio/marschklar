import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '../../ui/TabBar';

export const unstable_settings = { anchor: 'idag' };

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="idag" />
      <Tabs.Screen name="program" />
      <Tabs.Screen name="monstring" />
      <Tabs.Screen name="lar" />
      <Tabs.Screen name="verktyg" />
    </Tabs>
  );
}
