import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';

export default function AuthLoading() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        const hasCompletedOnboarding = await AsyncStorage.getItem('onboardingCompleted');
        if (hasCompletedOnboarding === 'true') {
          router.replace('/(tabs)/habits');
        } else {
          router.replace('/(auth)/OnboardingScreen');
        }
      } else {
        router.replace('/(auth)/LoginScreen');
      }
      setLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        const hasCompletedOnboarding = await AsyncStorage.getItem('onboardingCompleted');
        if (hasCompletedOnboarding === 'true') {
          router.replace('/(tabs)/habits');
        } else {
          router.replace('/(auth)/OnboardingScreen');
        }
      } else {
        router.replace('/(auth)/LoginScreen');
      }
      setLoading(false);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>טוען...</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  loadingText: {
    color: '#64748b',
    marginTop: 16,
  },
});
