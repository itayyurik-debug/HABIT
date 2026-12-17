import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../services/supabase';

export default function ChallengesScreen() {
  const { user } = useAuth();
  const [activeChallenges, setActiveChallenges] = useState<any[]>([]);
  const [sentChallenges, setSentChallenges] = useState<any[]>([]);
  const [receivedChallenges, setReceivedChallenges] = useState<any[]>([]);
  const [newChallengeText, setNewChallengeText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadChallenges();
  }, [user]);

  const loadChallenges = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Load active challenges where user is participant
      const { data: active, error: activeError } = await supabase
        .from('challenges')
        .select('*')
        .or(`participant1_id.eq.${user.id},participant2_id.eq.${user.id}`)
        .eq('status', 'active');

      if (activeError) throw activeError;

      // Load sent challenges
      const { data: sent, error: sentError } = await supabase
        .from('challenges')
        .select('*')
        .eq('challenger_id', user.id)
        .eq('status', 'pending');

      if (sentError) throw sentError;

      // Load received challenges
      const { data: received, error: receivedError } = await supabase
        .from('challenges')
        .select('*')
        .eq('receiver_id', user.id)
        .eq('status', 'pending');

      if (receivedError) throw receivedError;

      setActiveChallenges(active || []);
      setSentChallenges(sent || []);
      setReceivedChallenges(received || []);
    } catch (err) {
      console.error('Error loading challenges:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const sendChallenge = async (targetUserId: string) => {
    if (!newChallengeText.trim()) return;

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('challenges')
        .insert({
          challenger_id: user!.id,
          receiver_id: targetUserId,
          habit_name: newChallengeText.trim(),
          status: 'pending',
        });

      if (error) throw error;
      Alert.alert('אתגר נשלח!', `אתגר נשלח עבור "${newChallengeText.trim()}"`);
      setNewChallengeText('');
      loadChallenges();
    } catch (err) {
      console.error('Error sending challenge:', err);
      Alert.alert('שגיאה', 'שליחת אתגר כשלפה');
    } finally {
      setIsLoading(false);
    }
  };

  const acceptChallenge = async (challengeId: string) => {
    try {
      await supabase
        .from('challenges')
        .update({ status: 'active' })
        .eq('id', challengeId);
      loadChallenges();
    } catch (err) {
      console.error('Error accepting challenge:', err);
    }
  };

  const declineChallenge = async (challengeId: string) => {
    try {
      await supabase
        .from('challenges')
        .update({ status: 'declined' })
        .eq('id', challengeId);
      loadChallenges();
    } catch (err) {
      console.error('Error declining challenge:', err);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.challengeInput}>
        <TextInput
          placeholder="אתגר חדש (למשל, 7 ימי קריאה)"
          value={newChallengeText}
          onChangeText={setNewChallengeText}
          style={styles.input}
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.sendBtn} onPress={() => {
          const targetUser = 'friend-user-id'; // In real app, select from friends
          sendChallenge(targetUser);
        }}>
          <Text style={styles.sendBtnText}>שלח אתגר</Text>
        </TouchableOpacity>
      </View>

      {isLoading && <ActivityIndicator size="large" />}

      <View style={styles.challengesSection}>
        <Text style={styles.sectionTitle}>אתגרים פעילים</Text>
        <FlatList
          data={activeChallenges}
          renderItem={({ item }) => (
            <View style={styles.challengeItem}>
              <Text style={styles.challengeTitle}>{item.habit_name}</Text>
              <Text style={styles.challengeStatus}>{item.status}</Text>
            </View>
          )}
          keyExtractor={item => item.id}
        />
      </View>

      <View style={styles.challengesSection}>
        <Text style={styles.sectionTitle}>אתגרים שנשלחו</Text>
        <FlatList
          data={sentChallenges}
          renderItem={({ item }) => (
            <View style={styles.challengeItem}>
              <Text style={styles.challengeTitle}>{item.habit_name}</Text>
              <Text style={styles.challengeStatus}>{item.status}</Text>
            </View>
          )}
          keyExtractor={item => item.id}
        />
      </View>

      <View style={styles.challengesSection}>
        <Text style={styles.sectionTitle}>אתגרים שהתקבלו</Text>
        <FlatList
          data={receivedChallenges}
          renderItem={({ item }) => (
            <View style={styles.challengeItem}>
              <Text style={styles.challengeTitle}>{item.habit_name}</Text>
              <TouchableOpacity style={styles.acceptBtn} onPress={() => acceptChallenge(item.id)}>
                <Text style={styles.btnText}>קבלה</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.declineBtn} onPress={() => declineChallenge(item.id)}>
                <Text style={styles.btnText}>דחייה</Text>
              </TouchableOpacity>
            </View>
          )}
          keyExtractor={item => item.id}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', direction: 'rtl' },
  challengeInput: { padding: 20, marginBottom: 16, direction: 'rtl' },
  input: { width: '70%', height: 50, backgroundColor: '#1e293b', borderRadius: 12, paddingHorizontal: 12, color: '#f1f5f9', direction: 'rtl' },
  sendBtn: { backgroundColor: '#6366f1', padding: 12, borderRadius: 12, marginLeft: 8, alignItems: 'center', direction: 'rtl' },
  sendBtnText: { color: 'white', fontWeight: '500' },
  challengesSection: { paddingHorizontal: 20, direction: 'rtl' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#f1f5f9', marginBottom: 12 },
  challengeItem: { padding: 12, backgroundColor: '#334155', borderRadius: 8, marginBottom: 8, direction: 'rtl' },
  challengeTitle: { fontSize: 14, color: '#f1f5f9' },
  challengeStatus: { color: '#94a3b8', fontSize: 12 },
  acceptBtn: { backgroundColor: '#10b981', padding: 6, borderRadius: 4, marginLeft: 8 },
  declineBtn: { backgroundColor: '#ef4444', padding: 6, borderRadius: 4 },
  btnText: { color: 'white', fontSize: 12 },
});