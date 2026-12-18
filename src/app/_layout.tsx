import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { I18nManager, View, Text } from 'react-native';
import ErrorBoundary from '../components/ErrorBoundary';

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
    <ErrorBoundary fallback={
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a', padding: 20 }}>
        <Text style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>שגיאת מערכת</Text>
        <Text style={{ color: '#94a3b8', fontSize: 14, textAlign: 'center' }}>אירעה שגיאה בטעינת האפליקציה.</Text>
      </View>
    }>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ErrorBoundary>
  );
}
