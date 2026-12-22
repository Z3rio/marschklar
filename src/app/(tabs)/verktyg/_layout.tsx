import { Stack } from 'expo-router';

export const unstable_settings = { initialRouteName: 'index' };
export default () => <Stack screenOptions={{ headerShown: false }} />;
