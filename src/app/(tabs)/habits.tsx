import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  RefreshControl,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../services/supabase';
import { router } from 'expo-router';

type Habit = {
  id: string;
  name: string;
  description: string;
  targetDays: number;
  completedToday: boolean;
  streak: number;
  weekStart: string;
  weekNumber: number;
  unlocked: boolean;
  timesUnlocked: number;
};

export default function HabitsScreen() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [weekData, setWeekData] = useState({ currentWeek: '', streak: 0, totalXP: 0 });
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadUserData();
  }, [user]);

  const loadUserData = async () => {
    if (!user) return;

    try {
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      if (profile && profile.life_areas) {
        setHabits(profile.life_areas.flatMap((area: any) =>
          area.habits.map((habit: any) => ({
            id: habit.id,
            name: habit.name,
            description: habit.description || '',
            targetDays: habit.targetDays || 7,
            completedToday: habit.completedToday || false,
            streak: habit.streak || 0,
            weekStart: habit.weekStart || '',
            weekNumber: habit.weekNumber || 0,
            unlocked: habit.unlocked || false,
            timesUnlocked: habit.timesUnlocked || 0,
          }))
        ));
      }

      if (profile && profile.weekStats) {
        setWeekData({
          currentWeek: profile.weekStats.currentWeek || '',
          streak: profile.weekStats.streak || 0,
          totalXP: profile.weekStats.totalXP || 0,
        });
      }
    } catch (err) {
      console.error('Error loading user data:', err);
    }
  };

  const handleHabitPress = async (habitId: string) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit || habit.unlocked) return;

    const updatedHabit = {
      ...habit,
      completedToday: !habit.completedToday,
    };

    setHabits(prev => prev.map(h => h.id === habitId ? updatedHabit : h));

    try {
      await supabase
        .from('user_profiles')
        .update({
          'life_areas.habits': habits.map(h =>
            h.id === habitId ? updatedHabit : h
          )
        })
        .eq('user_id', user!.id);
    } catch (err) {
      console.error('Error updating habit:', err);
    }
  };

  const checkWeeklyUnlock = async () => {
    const activeHabits = habits.filter(h => !h.unlocked);
    const completedThisWeek = activeHabits.filter(h => h.completedToday);

    if (completedThisWeek.length > 0 && !activeHabits[0]?.unlocked) {
      const firstHabit = activeHabits[0];
      const updatedHabit = {
        ...firstHabit,
        unlocked: true,
        timesUnlocked: (firstHabit.timesUnlocked || 0) + 1,
        streak: (firstHabit.streak || 0) + 1,
      };

      setHabits(prev => prev.map(h => h.id === firstHabit.id ? updatedHabit : h));

      const xpAward = 100;
      try {
        await supabase
          .from('user_profiles')
          .update({ 'weekStats.totalXP': (weekData.totalXP || 0) + xpAward })
          .eq('user_id', user!.id);

        Alert.alert('נוצל!', `מזל טוב! נוצלת "${firstHabit.name}" וזכית ב-${xpAward} XP!`);
      } catch (err) {
        console.error('Error awarding XP:', err);
      }
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={async () => {
              setIsRefreshing(true);
              await loadUserData();
              setIsRefreshing(false);
            }}
          />
        }
      >
        {/* שבוע סטטיסטיקות */}
        <View style={styles.header}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{weekData.streak}</Text>
            <Text style={styles.statLabel}>יומ רצף</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{weekData.totalXP}</Text>
            <Text style={styles.statLabel}>XP</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{habits.filter(h => h.unlocked).length}</Text>
            <Text style={styles.statLabel}>נוצלו</Text>
          </View>
        </View>

        {/* רשימת הרגלים */}
        <FlatList
          data={habits}
          renderItem={({ item }) => (
            <View style={styles.habitItem}>
              <View style={styles.habitInfo}>
                <Text style={styles.habitName}>{item.name}</Text>
                <Text style={styles.habitDesc}>{item.description}</Text>
              </View>
              <View style={styles.habitProgress}>
                <View style={[
                  styles.progressBar,
                  { width: `${(item.completedToday ? 100 : 0) / Math.max(1, item.targetDays) * 100}%` }
                ]} />
                <Text style={styles.progressText}>
                  {item.completedToday ? 'בוצע' : '�מתין'} / {item.targetDays} ימים
                </Text>
              </View>
              {item.unlocked && (
                <View style={styles.unlockedBadge}>
                  <Text style={styles.unlockedText}>🏆 נוצל!</Text>
                </View>
              )}
              {!item.unlocked && (
                <TouchableOpacity style={[
                  styles.habitBtn,
                  { backgroundColor: item.completedToday ? '#10b981' : '#334155' }
                ]} onPress={() => handleHabitPress(item.id)}>
                  <Text style={styles.habitBtnText}>
                    {item.completedToday ? '✓ בוצע' : 'סמן כבוצע'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          keyExtractor={item => item.id}
          horizontal={false}
        />

        {/* כפתור הוספת הרגל חדש */}
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/(auth)/OnboardingScreen')}>
          <Text style={styles.addBtnText}>+ הרגל חדש</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', direction: 'rtl' },
  content: { padding: 20, direction: 'rtl' },
  header: { paddingBottom: 20, borderBottomWidth: 1, borderColor: '#334155', marginBottom: 20, direction: 'rtl' },
  statBox: { flex: 1, alignItems: 'center', marginHorizontal: 4, direction: 'rtl' },
  statValue: { fontSize: 24, fontWeight: '600', color: '#f1f5f9' },
  statLabel: { fontSize: 12, color: '#94a3b8', marginTop: 4 },
  habitItem: { padding: 16, backgroundColor: '#1e293b', borderRadius: 12, marginBottom: 12, direction: 'rtl' },
  habitInfo: { flex: 1 },
  habitName: { fontSize: 18, fontWeight: '600', color: '#f1f5f9' },
  habitDesc: { fontSize: 14, color: '#94a3b8' },
  habitProgress: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 8, marginBottom: 4, direction: 'rtl' },
  progressBar: { height: '100%', borderRadius: 4, backgroundColor: '#334155' },
  progressText: { fontSize: 12, color: '#64748b', alignSelf: 'flex-end', marginRight: 8 },
  unlockedBadge: { padding: 4, backgroundColor: '#059669', borderRadius: 6, marginTop: 4 },
  unlockedText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  habitBtn: { padding: 10, borderRadius: 8, alignItems: 'center' },
  habitBtnText: { color: 'white', fontWeight: '500' },
  addBtn: { backgroundColor: '#6366f1', padding: 12, borderRadius: 12, alignItems: 'center', marginTop: 16, direction: 'rtl' },
  addBtnText: { color: 'white', fontWeight: '500' },
  refreshContainer: { padding: 12 },
});