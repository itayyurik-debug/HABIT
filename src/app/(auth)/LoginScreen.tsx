import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('שגיאה', 'נא למלא את כל השדות');
      return;
    }
    setLoggingIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        Alert.alert('שגיאה', error.message);
      } else {
        router.replace('/(tabs)/habits');
      }
    } catch (err) {
      Alert.alert('שגיאה', 'אימות נכשל');
    } finally {
      setLoggingIn(false);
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
          <Text style={styles.subtitle}>המשחק שבונה אותך</Text>
        </View>

        <View style={styles.form}>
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
            style={[styles.btn, loggingIn && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loggingIn}
          >
            {loggingIn ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.btnText}>התחברות</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity onPress={() => router.replace('/(auth)/SignupScreen')}>
            <Text style={styles.footerText}>
              אין לך חשבון? <Text style={styles.footerLink}>צור חשבון חדש</Text>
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
  logo: { fontSize: 42, fontWeight: '800', color: '#6366f1', letterSpacing: -1 },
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
    backgroundColor: '#6366f1',
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  btnText: { color: 'white', fontWeight: '700', fontSize: 18 },
  footer: { marginTop: 32, alignItems: 'center' },
  footerText: { color: '#94a3b8', fontSize: 14 },
  footerLink: { color: '#6366f1', fontWeight: '700' },
});
