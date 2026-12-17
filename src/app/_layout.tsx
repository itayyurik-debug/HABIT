import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { I18nManager } from 'react-native';

export default function RootLayout() {
  useEffect(() => {
    // Force RTL for Hebrew
    try {
      if (!I18nManager.isRTL) {
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(true);
      }
    } catch (e) {
      console.log('Error forcing RTL:', e);
    }
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
