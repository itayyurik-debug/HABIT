import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const handleLogin = async () => {
    setLoggingIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      setLoggingIn(false);
      if (error) {
        Alert.alert('שגיאה', error.message);
      } else {
        router.replace('/(tabs)/habits');
      }
    } catch (err) {
      setLoggingIn(false);
      Alert.alert('שגיאה', 'אימות נכשל');
    }
  };

  const handleSignup = () => {
    router.replace('/(auth)/SignupScreen');
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>התחברות</Text>
        <TextInput
          placeholder="אימייל"
          placeholderTextColor="#64748b"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          autoCapitalize="none"
        />
        <TextInput
          placeholder="סיסמה"
          placeholderTextColor="#64748b"
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          secureTextEntry
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loggingIn}>
          <Text style={styles.btnText}>התחבר</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSignup} style={styles.linkContainer}>
          <Text style={styles.linkText}>
            אין לך חשבון? <Text style={styles.link}>התחל כאן</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', direction: 'rtl', justifyContent: 'center' },
  section: { padding: 24, direction: 'rtl' },
  sectionTitle: { fontSize: 24, fontWeight: '600', color: '#f1f5f9', marginBottom: 16, textAlign: 'right' },
  input: { width: '100%', height: 50, backgroundColor: '#1e293b', borderRadius: 12, paddingHorizontal: 16, color: '#f1f5f9', marginBottom: 12, direction: 'rtl', textAlign: 'right' },
  btn: { backgroundColor: '#6366f1', padding: 16, borderRadius: 12, alignItems: 'center', direction: 'rtl' },
  btnText: { color: 'white', fontWeight: '600', fontSize: 16 },
  linkContainer: { marginTop: 16, alignItems: 'center' },
  link: { color: '#6366f1', fontWeight: '500' },
  linkText: { color: '#94a3b8', textAlign: 'center' },
});
