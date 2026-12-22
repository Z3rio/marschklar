import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '../../ui/TabBar';

export const unstable_settings = { anchor: 'trana' };

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="trana" />
      <Tabs.Screen name="lar" />
      <Tabs.Screen name="verktyg" />
      <Tabs.Screen name="sok" />
    </Tabs>
  );
}
