import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../services/supabase';

export default function SocialScreen() {
  const { user } = useAuth();
  const [friends, setFriends] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingRequests, setPendingRequests] = useState<{ id: string; sender_id: string }[]>([]);
  const [usersFound, setUsersFound] = useState<{ user_id: string; username: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadFriendsData();
  }, [user]);

  const loadFriendsData = async () => {
    if (!user) return;

    try {
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('friends')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      if (profile && profile.friends) {
        setFriends(profile.friends);
      }

      const { data: requests, error: reqError } = await supabase
        .from('friend_requests')
        .select('*')
        .eq('receiver_id', user.id)
        .eq('status', 'pending');

      if (reqError) throw reqError;
      if (requests) {
        setPendingRequests(requests);
      }
    } catch (err) {
      console.error('Error loading friends:', err);
    }
  };

  const searchUsers = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setUsersFound([]);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('user_id, username')
        .ilike('username', `%${query}%`);

      if (error) throw error;
      setUsersFound(data || []);
    } catch (err) {
      console.error('Error searching users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const sendFriendRequest = async (targetUserId: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('friend_requests')
      .insert({
        sender_id: user.id,
        receiver_id: targetUserId,
        status: 'pending',
      });

    if (error) {
      Alert.alert('שגיאה', error.message);
    } else {
      Alert.alert('בקשה נשלחה', 'בקשת חברות נשלחה בהצלחה!');
      setSearchQuery('');
      setUsersFound([]);
      loadFriendsData();
    }
  };

  const acceptFriendRequest = async (requestId: string, senderId: string) => {
    if (!user) return;
    await supabase
      .from('friend_requests')
      .update({ status: 'accepted' })
      .eq('id', requestId);

    // Get current friends for user
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('friends')
      .eq('user_id', user.id)
      .single();

    const currentFriends = userProfile?.friends || [];

    await supabase
      .from('user_profiles')
      .update({ friends: [...currentFriends, senderId] })
      .eq('user_id', user.id);

    // Get current friends for sender
    const { data: senderProfile } = await supabase
      .from('user_profiles')
      .select('friends')
      .eq('user_id', senderId)
      .single();

    const senderFriends = senderProfile?.friends || [];

    await supabase
      .from('user_profiles')
      .update({ friends: [...senderFriends, user.id] })
      .eq('user_id', senderId);

    loadFriendsData();
  };

  const declineFriendRequest = async (requestId: string) => {
    await supabase
      .from('friend_requests')
      .update({ status: 'declined' })
      .eq('id', requestId);
    loadFriendsData();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          placeholder="חיפוש משתמשים..."
          placeholderTextColor="#94a3b8"
          value={searchQuery}
          onChangeText={searchUsers}
          style={styles.input}
          autoCapitalize="none"
        />
        {isLoading && (
          <ActivityIndicator size="small" color="#6366f1" style={{ marginTop: 8 }} />
        )}
        {usersFound.length > 0 && (
          <View style={styles.resultsContainer}>
            {usersFound.map((item) => (
              <TouchableOpacity key={item.user_id} style={styles.userItem} onPress={() => sendFriendRequest(item.user_id)}>
                <Text style={styles.userText}>{item.username}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={styles.friendsSection}>
        <Text style={styles.sectionTitle}>חברים ({friends.length})</Text>

        {pendingRequests.length > 0 ? (
          <View style={styles.requests}>
            <Text style={styles.requestsTitle}>בקשות חברות ממתינות ({pendingRequests.length})</Text>
            {pendingRequests.map((req) => (
              <View key={req.id} style={styles.requestItem}>
                <Text style={styles.requestText}>בקשת חבר מ-{req.sender_id.substring(0, 6)}...</Text>
                <View style={styles.requestActions}>
                  <TouchableOpacity style={styles.acceptBtn} onPress={() => acceptFriendRequest(req.id, req.sender_id)}>
                    <Text style={styles.acceptBtnText}>קבל</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.declineBtn} onPress={() => declineFriendRequest(req.id)}>
                    <Text style={styles.declineBtnText}>דחה</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.noRequests}>אין בקשות חברות ממתינות</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', direction: 'rtl' },
  searchBar: { padding: 20, marginBottom: 10, direction: 'rtl' },
  input: { width: '100%', height: 50, backgroundColor: '#1e293b', borderRadius: 12, paddingHorizontal: 16, color: '#f1f5f9', direction: 'rtl', textAlign: 'right' },
  resultsContainer: { marginTop: 8, backgroundColor: '#1e293b', borderRadius: 8, overflow: 'hidden' },
  userItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#334155' },
  userText: { color: '#f1f5f9', textAlign: 'right' },
  friendsSection: { paddingHorizontal: 20, direction: 'rtl' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#f1f5f9', marginBottom: 12, textAlign: 'right' },
  requests: { marginBottom: 20 },
  requestsTitle: { fontSize: 14, color: '#94a3b8', marginBottom: 8, textAlign: 'right' },
  requestItem: { padding: 12, backgroundColor: '#334155', borderRadius: 8, marginBottom: 8, flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  requestText: { color: '#f1f5f9', fontSize: 14 },
  requestActions: { flexDirection: 'row-reverse', gap: 8 },
  acceptBtn: { backgroundColor: '#10b981', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  acceptBtnText: { color: 'white', fontSize: 12, fontWeight: '500' },
  declineBtn: { backgroundColor: '#ef4444', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  declineBtnText: { color: 'white', fontSize: 12, fontWeight: '500' },
  noRequests: { color: '#64748b', marginBottom: 20, textAlign: 'right' },
});
