import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!email || !password || !username) {
      Alert.alert('שגיאה', 'נא למלא את כל השדות');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username,
          },
        },
      });

      if (error) {
        Alert.alert('שגיאה', error.message);
      } else {
        // Initial profile creation is usually handled via Supabase triggers,
        // but let's navigate to onboarding to complete the profile setup.
        Alert.alert('הצלחה', 'החשבון נוצר בהצלחה!');
        router.replace('/(auth)/OnboardingScreen');
      }
    } catch (err) {
      Alert.alert('שגיאה', 'הרשמה נכשלה');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.logo}>Habit Hero</Text>
          <Text style={styles.subtitle}>צור חשבון כדי להתחיל לשחק</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            placeholder="שם משתמש"
            placeholderTextColor="#94a3b8"
            value={username}
            onChangeText={setUsername}
            style={styles.input}
            autoCapitalize="none"
          />
          <TextInput
            placeholder="אימייל"
            placeholderTextColor="#94a3b8"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            placeholder="סיסמה"
            placeholderTextColor="#94a3b8"
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            secureTextEntry
            autoCapitalize="none"
          />
          <TouchableOpacity
            style={[styles.btn, loading && { opacity: 0.7 }]}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.btnText}>הרשמה</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity onPress={() => router.replace('/(auth)/LoginScreen')}>
            <Text style={styles.footerText}>
              כבר יש לך חשבון? <Text style={styles.footerLink}>התחבר כאן</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24, direction: 'rtl' },
  header: { alignItems: 'center', marginBottom: 48 },
  logo: { fontSize: 42, fontWeight: '800', color: '#10b981', letterSpacing: -1 },
  subtitle: { fontSize: 16, color: '#94a3b8', marginTop: 8 },
  form: { width: '100%' },
  input: {
    width: '100%',
    height: 56,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    paddingHorizontal: 16,
    color: '#f1f5f9',
    marginBottom: 16,
    fontSize: 16,
    textAlign: 'right',
    borderWidth: 1,
    borderColor: '#334155'
  },
  btn: {
    backgroundColor: '#10b981',
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  btnText: { color: 'white', fontWeight: '700', fontSize: 18 },
  footer: { marginTop: 32, alignItems: 'center' },
  footerText: { color: '#94a3b8', fontSize: 14 },
  footerLink: { color: '#10b981', fontWeight: '700' },
});
