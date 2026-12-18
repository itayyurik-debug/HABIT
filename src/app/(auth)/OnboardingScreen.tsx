import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ImagePicker,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../hooks/useAuth';
import { router } from 'expo-router';
import ErrorBoundary from '../../components/ErrorBoundary';
import Constants from 'expo-constants';

export default function OnboardingScreen() {
  const [step, setStep] = useState<'username' | 'avatar' | 'life-areas' | 'habits' | 'complete'>('username');
  const [lifeAreas, setLifeAreas] = useState<any[]>([]);
  const [currentAreaIndex, setCurrentAreaIndex] = useState(0);
  const [habitsInput, setHabitsInput] = useState('');
  const [username, setUsername] = useState('');
  const [avatar, setAvatar] = useState<'hero1' | 'hero2' | 'hero3' | 'hero4'>('hero1');
  const [avatarOptions, setAvatarOptions] = useState<any[]>([]);
  const { user } = useAuth();

  const defaultAreas = [
    'Personal Growth',
    'Sports/Fitness',
    'Studies',
    'Nutrition',
    'Hobbies',
    'Grooming/Self-care',
    'Sleep',
    'Mindfulness',
    'Finance',
    'Social Skills',
  ];

  useEffect(() => {
    // Load avatar options from assets or use defaults
    const avatars = [
      { id: 'hero1', name: 'Hero 1', image: require('../../assets/avatars/hero1.png') },
      { id: 'hero2', name: 'Hero 2', image: require('../../assets/avatars/hero2.png') },
      { id: 'hero3', name: 'Hero 3', image: require('../../assets/avatars/hero3.png') },
      { id: 'hero4', name: 'Hero 4', image: require('../../assets/avatars/hero4.png') },
    ];
    setAvatarOptions(avatars);

    // Check if onboarding was completed
    // AsyncStorage.getItem('onboardingCompleted').then(...)
  }, []);

  useEffect(() => {
    if (lifeAreas.length === 0 && step === 'life-areas') {
      setLifeAreas(defaultAreas.map(name => ({ id: name.toLowerCase().replace(/\s+/g, '-'), name, selectedHabits: [] })));
    }
  }, [lifeAreas, step]);

  const handleStepChange = (nextStep: string) => {
    setStep(nextStep);
  };

  const selectAvatar = (avatarId: string) => {
    setAvatar(avatarId);
  };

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

  const nextStep = () => {
    switch (step) {
      case 'username':
        if (username.trim()) {
          setStep('avatar');
        }
        break;
      case 'avatar':
        setStep('life-areas');
        break;
      case 'life-areas':
        // Save to Supabase and AsyncStorage
        saveOnboardingData();
        break;
      case 'habits':
        setStep('complete');
        break;
      case 'complete':
        router.replace('/(tabs)/habits');
        break;
    }
  };

  const saveOnboardingData = async () => {
    try {
      // Save to Supabase profiles table
      await fetch('https://lwqhegxtwejlhazyhkps.supabase.co/rest/v1/profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          id: user?.uid,
          display_name: username,
          username: username.toLowerCase().replace(/\s+/g, ''),
          avatar_url: `/assets/avatars/${avatar}.png`,
          selected_avatar_id: avatar,
          onboarding_completed: false,
          total_xp: 0,
          level: 1,
          streak: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }),
      });

      // Save to AsyncStorage for quick access
      await AsyncStorage.setItem('onboardingCompleted', 'true');
      await AsyncStorage.setItem('username', username);
      await AsyncStorage.setItem('lifeAreas', JSON.stringify(lifeAreas));
      await AsyncStorage.setItem('avatar', avatar);

      setStep('complete');
    } catch (error) {
      console.error('Error saving onboarding data:', error);
    }
  };

  const handleDone = async () => {
    await saveOnboardingData();
    router.replace('/(tabs)/habits');
  };

  return (
    <ErrorBoundary fallback={<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a', padding: 20 }}><Text style={{ color: '#f1f5f9', fontSize: 18 }}>שגיאה בטעינת המסך</Text></View>}>
      {step === 'username' && (
        <View style={styles.container}>
          <Text style={styles.sectionTitle}>בחר שם משתמש</Text>
          <TextInput
            placeholder="לדוגמה: @alex_hero"
            placeholderTextColor="#94a3b8"
            value={username}
            onChangeText={setUsername}
            style={styles.input}
            autoCapitalize="none"
            autoComplete="username"
          />
          <TouchableOpacity style={styles.nextBtn} onPress={() => setStep('username')}>
            <Text style={styles.nextBtnText}>המשך ←</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 'avatar' && (
        <View style={styles.container}>
          <Text style={styles.sectionTitle}>בחר אימוטרון</Text>
          <View style={styles.avatarGrid}>
            {avatarOptions.map((opt, i) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.avatarItem,
                  avatar === opt.id && styles.avatarSelected,
                ]}
                onPress={() => selectAvatar(opt.id)}
              >
                <Image
                  source={opt.image}
                  style={styles.avatarImage}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.nextBtn} onPress={() => setStep('life-areas')}>
            <Text style={styles.nextBtnText}>המשך ←</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 'life-areas' && (
        <View style={styles.container}>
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

          <View style={styles.progressBar}>
            {lifeAreas.map((_, i) => (
              <View key={i} style={[
                styles.progressDot,
                i < currentAreaIndex + 1 && styles.progressDotFilled,
              ]} />
            ))}
          </View>

          <View style={styles.buttons}>
            {currentAreaIndex > 0 && (
              <TouchableOpacity style={styles.prevBtn} onPress={() => setCurrentAreaIndex(c => Math.max(0, c - 1))}>
                <Text style={styles.prevBtnText}>הקודם</Text>
              </TouchableOpacity>
            )}
            {currentAreaIndex < lifeAreas.length - 1 && (
              <TouchableOpacity style={styles.nextBtn} onPress={() => setCurrentAreaIndex(c => c + 1)}>
                <Text style={styles.nextBtnText}>הבא ←</Text>
              </TouchableOpacity>
            )}
            {currentAreaIndex === lifeAreas.length - 1 && (
              <TouchableOpacity style={styles.finishBtn} onPress={handleDone}>
                <Text style={styles.finishBtnText}>התחל עם Habit Hero ←</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {step === 'habits' && (
        <View style={styles.container}>
          <Text style={styles.sectionTitle}>הגדר את ההרגל הראשון</Text>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>מהו ההרגל השבועי שלך?</Text>
            <TextInput
              placeholder="לדוגמה: 10 דקות קריאה ביום"
              placeholderTextColor="#94a3b8"
              value={habitsInput}
              onChangeText={setHabitsInput}
              style={styles.input}
              autoCapitalize="sentences"
            />
          </View>
          <TouchableOpacity style={styles.nextBtn} onPress={() => setStep('complete')}>
            <Text style={styles.nextBtnText}>סיום ←</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 'complete' && (
        <View style={styles.container}>
          <Text style={styles.sectionTitle}>ברוכים הבאים!</Text>
          <Text style={{ color: '#10b981', fontSize: 24, marginBottom: 16 }}>Habit Hero</Text>
          <Text style={{ color: '#64748b', fontSize: 16, textAlign: 'center', marginBottom: 32 }}>
            ההרגלים שלך יעקבו אחר הצמיחה שלך לאורך הזמן
          </Text>
          <TouchableOpacity style={styles.nextBtn} onPress={() => setStep('complete')}>המשך</TouchableOpacity>
        </View>
      )}
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', direction: 'rtl' },
  scrollContainer: { paddingHorizontal: 20, paddingBottom: 40, direction: 'rtl' },
  section: { marginBottom: 24, direction: 'rtl' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#f1f5f9', marginBottom: 8, textAlign: 'right' },
  input: { width: '100%', height: 50, backgroundColor: '#1e293b', borderRadius: 12, paddingHorizontal: 16, color: '#f1f5f9', marginBottom: 12, direction: 'rtl', textAlign: 'right' },
  avatarGrid: { flexDirection: 'row', justifyContent: 'center', marginBottom: 32, direction: 'rtl' },
  avatarItem: { marginHorizontal: 8 },
  avatarSelected: { borderWidth: 4, borderColor: '#6366f1', width: 80, height: 80, borderRadius: 40 },
  avatarImage: { width: 80, height: 80, borderRadius: 40 },
  lifeArea: { marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderColor: '#334155', direction: 'rtl' },
  areaName: { fontSize: 16, fontWeight: '500', color: '#f1f5f9', marginBottom: 8, textAlign: 'right' },
  habitsList: { flexDirection: 'row-reverse', flexWrap: 'wrap', marginBottom: 8, direction: 'rtl' },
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