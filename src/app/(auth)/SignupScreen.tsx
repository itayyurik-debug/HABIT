import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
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
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username,
        },
      },
    });
    setLoading(false);
    if (error) {
      Alert.alert('שגיאה', error.message);
    } else {
      Alert.alert('הצלחה', 'החשבון נוצר בהצלחה! נא לעבור לשלב ההתאמה האישית.');
      router.replace('/(auth)/OnboardingScreen');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>יצירת חשבון</Text>
        <TextInput
          placeholder="שם משתמש"
          placeholderTextColor="#64748b"
          value={username}
          onChangeText={setUsername}
          style={styles.input}
          autoCapitalize="none"
        />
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
          secureTextEntry
          style={styles.input}
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.btn} onPress={handleSignup} disabled={loading}>
          <Text style={styles.btnText}>הירשם</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.replace('/(auth)/LoginScreen')} style={styles.linkContainer}>
          <Text style={styles.linkText}>
            כבר יש לך חשבון? <Text style={styles.link}>התחבר כאן</Text>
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
  btn: { backgroundColor: '#10b981', padding: 16, borderRadius: 12, alignItems: 'center', direction: 'rtl' },
  btnText: { color: 'white', fontWeight: '600', fontSize: 16 },
  linkContainer: { marginTop: 16, alignItems: 'center' },
  link: { color: '#6366f1', fontWeight: '500' },
  linkText: { color: '#94a3b8', textAlign: 'center' },
});
