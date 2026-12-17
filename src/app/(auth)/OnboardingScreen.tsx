import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../hooks/useAuth';
import { router } from 'expo-router';

export default function OnboardingScreen() {
  const [lifeAreas, setLifeAreas] = useState<any[]>([]);
  const [currentAreaIndex, setCurrentAreaIndex] = useState(0);
  const [habitsInput, setHabitsInput] = useState('');
  const [username, setUsername] = useState('');
  const { user } = useAuth();

  const defaultAreas = [
    'בריאות פיזית',
    'נפש בריאה',
    'פרודוקטיביות',
    'מערכות יחסים',
    'מימון',
  ];

  useEffect(() => {
    if (lifeAreas.length === 0) {
      setLifeAreas(defaultAreas.map(name => ({ id: Math.random().toString(36).substr(2, 9), name, selectedHabits: [] })));
    }
  }, []);

  const addArea = () => {
    if (habitsInput.trim() && currentAreaIndex < lifeAreas.length) {
      setLifeAreas(prev => {
        const newAreas = [...prev];
        newAreas[currentAreaIndex].selectedHabits.push(habitsInput.trim());
        return newAreas;
      });
      setHabitsInput('');
    }
  };

  const removeHabit = (areaId: string, habit: string) => {
    setLifeAreas(prev => prev.map(area => {
      if (area.id === areaId) {
        return { ...area, selectedHabits: area.selectedHabits.filter((h: string) => h !== habit) };
      }
      return area;
    }));
  };

  const nextArea = () => {
    if (currentAreaIndex < lifeAreas.length - 1) {
      setCurrentAreaIndex(c => c + 1);
    } else {
      AsyncStorage.setItem('onboardingCompleted', 'true');
      AsyncStorage.setItem('username', username);
      AsyncStorage.setItem('lifeAreas', JSON.stringify(lifeAreas));
      router.replace('/(tabs)/habits');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Username Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>בחר שם משתמש</Text>
          <TextInput
            placeholder="לדוגמה: @alex_hero"
            placeholderTextColor="#94a3b8"
            value={username}
            onChangeText={setUsername}
            style={styles.input}
            autoCapitalize="none"
          />
        </View>

        {/* Life Areas Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>מהם תחומי החיים שתרצה לשפר?</Text>
          {lifeAreas.map((area, index) => (
            <View key={area.id} style={styles.lifeArea}>
              <Text style={styles.areaName}>{area.name}</Text>
              <View style={styles.habitsList}>
                {area.selectedHabits.map((habit: string, hIndex: number) => (
                  <View key={habit + hIndex} style={styles.habitChip}>
                    <Text style={styles.habitText}>{habit}</Text>
                    <TouchableOpacity style={styles.removeBtn} onPress={() => removeHabit(area.id, habit)}>
                      <Text style={styles.removeText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              {currentAreaIndex === index && (
                <View style={styles.addHabitRow}>
                  <TextInput
                    placeholder="הוסף הרגל..."
                    placeholderTextColor="#94a3b8"
                    value={habitsInput}
                    onChangeText={setHabitsInput}
                    style={styles.addHabitInput}
                  />
                  <TouchableOpacity style={styles.addHabitBtn} onPress={addArea}>
                    <Text style={styles.addHabitText}>הוסף</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressBar}>
          {lifeAreas.map((_, i) => (
            <View key={i} style={[
              styles.progressDot,
              i < currentAreaIndex + 1 && styles.progressDotFilled,
            ]} />
          ))}
        </View>

        {/* Navigation Buttons */}
        <View style={styles.buttons}>
          {currentAreaIndex < lifeAreas.length - 1 && (
            <TouchableOpacity style={styles.nextBtn} onPress={nextArea}>
              <Text style={styles.nextBtnText}>הבא ←</Text>
            </TouchableOpacity>
          )}
          {currentAreaIndex === lifeAreas.length - 1 && (
            <TouchableOpacity style={styles.finishBtn} onPress={nextArea}>
              <Text style={styles.finishBtnText}>התחל עם Habit Hero ←</Text>
            </TouchableOpacity>
          )}
          {currentAreaIndex > 0 && (
            <TouchableOpacity style={styles.prevBtn} onPress={() => setCurrentAreaIndex(c => Math.max(0, c - 1))}>
              <Text style={styles.prevBtnText}>הקודם</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', direction: 'rtl' },
  scrollContainer: { paddingHorizontal: 20, paddingBottom: 40, direction: 'rtl' },
  section: { marginBottom: 24, direction: 'rtl' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#f1f5f9', marginBottom: 8, textAlign: 'right' },
  input: { width: '100%', height: 50, backgroundColor: '#1e293b', borderRadius: 12, paddingHorizontal: 16, color: '#f1f5f9', marginBottom: 12, direction: 'rtl', textAlign: 'right' },
  lifeArea: { marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderColor: '#334155', direction: 'rtl' },
  areaName: { fontSize: 16, fontWeight: '500', color: '#f1f5f9', marginBottom: 8, textAlign: 'right' },
  habitsList: { flexDirection: 'row-reverse', flexWrap: 'wrap', marginBottom: 8 },
  habitChip: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#334155', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, margin: 4, direction: 'rtl' },
  habitText: { color: '#f1f5f9', marginLeft: 6 },
  removeBtn: { marginLeft: 4 },
  removeText: { color: '#ff7849', fontWeight: 'bold', fontSize: 18 },
  addHabitRow: { flexDirection: 'row-reverse', alignItems: 'center', marginTop: 8, direction: 'rtl' },
  addHabitInput: { flex: 1, height: 38, backgroundColor: '#1e293b', borderRadius: 20, paddingHorizontal: 12, color: '#f1f5f9', textAlign: 'right' },
  addHabitBtn: { backgroundColor: '#6366f1', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8 },
  addHabitText: { color: 'white', fontWeight: '500' },
  progressBar: { flexDirection: 'row-reverse', justifyContent: 'center', marginVertical: 24, direction: 'rtl' },
  progressDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#334155', marginHorizontal: 4 },
  progressDotFilled: { backgroundColor: '#6366f1' },
  buttons: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 32, direction: 'rtl' },
  prevBtn: { backgroundColor: '#334155', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  prevBtnText: { color: '#94a3b8' },
  nextBtn: { backgroundColor: '#10b981', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  nextBtnText: { color: 'white', fontWeight: '600' },
  finishBtn: { backgroundColor: '#8b5cf4', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  finishBtnText: { color: 'white', fontWeight: '600' },
});
