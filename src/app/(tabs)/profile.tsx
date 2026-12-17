import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../services/supabase';

export default function ProfileScreen() {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState({
    username: '',
    avatarColor: '#6366f1',
    level: 1,
    xp: 0,
    totalXP: 0,
    streak: 0,
  });
  const [selectedAvatar, setSelectedAvatar] = useState('hero1');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, [user]);

  const loadProfileData = async () => {
    if (!user) return;

    try {
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      if (profile) {
        setProfileData({
          username: profile.username || user.email?.split('@')[0] || 'Hero',
          avatarColor: profile.avatar_color || '#6366f1',
          level: profile.level || 1,
          xp: profile.xp || 0,
          totalXP: profile.total_xp || 0,
          streak: profile.streak || 0,
        });
        setSelectedAvatar(profile.selected_avatar || 'hero1');
      }
    } catch (err) {
      console.error('Error loading profile:', err);
    }
  };

  const avatarOptions = [
    'hero1', 'hero2', 'hero3', 'hero4', 'hero5',
    'hero6', 'hero7', 'hero8', 'hero9', 'hero10',
  ];

  const saveProfile = async () => {
    if (!user) return;
    await supabase
      .from('user_profiles')
      .update({
        username: profileData.username,
        avatar_color: profileData.avatarColor,
        selected_avatar: selectedAvatar,
      })
      .eq('user_id', user.id);

    Alert.alert('שמור!', 'הפרופיל עודכן בהצלחה.');
    setIsEditing(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profileHeader}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <Image
              source={require('../../assets/images/favicon.png')}
              style={styles.avatar}
            />
            <View style={styles.avatarBorder}>
              <TouchableOpacity onPress={() => setIsEditing(true)}>
                <Text style={styles.editText}>ערוך</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* User info */}
          <View style={styles.userInfo}>
            <Text style={styles.usernameText}>{profileData.username}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{profileData.level}</Text>
                <Text style={styles.statLabel}>רמה</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{profileData.streak}</Text>
                <Text style={styles.statLabel}>סדרת ימים</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{profileData.totalXP}</Text>
                <Text style={styles.statLabel}>XP</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Avatar Customization */}
        {isEditing && (
          <View style={styles.customization}>
            <Text style={styles.title}>התאם אישית</Text>
            <View style={styles.avatarOptionsRow}>
              {avatarOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.avatarOption,
                    { backgroundColor: selectedAvatar === option ? profileData.avatarColor : '#1e293b' },
                  ]}
                  onPress={() => setSelectedAvatar(option)}
                >
                  <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={saveProfile}>
              <Text style={styles.saveText}>שמור שינויים</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Life Areas Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>תחומי חיים</Text>
          <Text style={styles.subText}>בריאות פיזית, נפש בריאה, פרודוקטיביות, מערכות יחסים, מימון</Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>רמה {profileData.level}</Text>
          <View style={styles.progressBarBg}>
            <View style={[
              styles.progressBarFill,
              { width: `${(profileData.xp / (profileData.totalXP || 1)) * 100}%` }
            ]} />
          </View>
          <Text style={styles.progressPercentText}>
            {Math.round((profileData.xp / (profileData.totalXP || 1)) * 100)}% השלמה
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', direction: 'rtl' },
  scroll: { paddingBottom: 20, direction: 'rtl' },
  profileHeader: { padding: 20, paddingBottom: 32, direction: 'rtl' },
  avatarContainer: { alignItems: 'center', marginBottom: 16, direction: 'rtl' },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#334155' },
  avatarBorder: { position: 'relative', width: 100, height: 100 },
  editText: { position: 'absolute', bottom: -8, left: -8, backgroundColor: '#6366f1', borderRadius: 16, padding: 4, color: 'white', fontSize: 12, fontWeight: 'bold' },
  userInfo: { marginTop: 20, direction: 'rtl' },
  usernameText: { fontSize: 24, fontWeight: '600', color: '#f1f5f9', textAlign: 'center' },
  statsRow: { flexDirection: 'row-reverse', justifyContent: 'center', marginTop: 12, gap: 24 },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 18, color: '#6366f1', marginHorizontal: 2 },
  statLabel: { fontSize: 12, color: '#64748b' },
  customization: { padding: 20, marginTop: 20, direction: 'rtl' },
  title: { fontSize: 18, fontWeight: '600', color: '#f1f5f9', marginBottom: 16 },
  avatarOptionsRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  avatarOption: { width: 60, height: 40, borderRadius: 8, padding: 8, alignItems: 'center', justifyContent: 'center' },
  optionText: { color: '#f1f5f9', fontSize: 12, fontWeight: '500' },
  saveBtn: { backgroundColor: '#10b981', padding: 12, borderRadius: 12, alignItems: 'center', marginTop: 12, direction: 'rtl' },
  saveText: { color: 'white', fontWeight: '500' },
  section: { padding: 16, marginTop: 20, backgroundColor: '#334155', borderRadius: 12, direction: 'rtl' },
  sectionTitle: { fontSize: 16, fontWeight: '500', color: '#f1f5f9', marginBottom: 8 },
  subText: { color: '#64748b', marginBottom: 12 },
  progressContainer: { padding: 16, marginTop: 12, direction: 'rtl' },
  progressText: { fontSize: 14, color: '#94a3b8', marginBottom: 8 },
  progressBarBg: { height: 8, borderRadius: 4, backgroundColor: '#1e293b', overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4, backgroundColor: '#6366f1' },
  progressPercentText: { fontSize: 12, color: '#94a3b8', marginTop: 4, textAlign: 'right' },
});