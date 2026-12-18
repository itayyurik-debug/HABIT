import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, ActivityIndicator, KeyboardAvoidingView } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../services/supabase';

type ChatMessage = {
  id: string;
  from_user_id: string;
  to_user_id: string;
  content: string;
  created_at: string;
  read_by: string[];
};

export default function ChatScreen() {
  const { user } = useAuth();
  const [targetUser, setTargetUser] = useState<string | null>(null);
  const [targetUsername, setTargetUsername] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    loadMessages();
  }, [targetUser]);

  const loadMessages = async () => {
    if (!user || !targetUser) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`from_user_id.eq.${user.id}.to_user_id.eq.${targetUser}`)
        .or(`from_user_id.eq.${targetUser}.to_user_id.eq.${user.id}`)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (err) {
      console.error('Error loading messages:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || !targetUser) return;

    setIsSending(true);
    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          from_user_id: user.id,
          to_user_id: targetUser,
          content: newMessage.trim(),
          read_by: [user.id],
        });

      if (error) throw error;
      setNewMessage('');
      loadMessages();
    } catch (err) {
      console.error('Error sending message:', err);
      Alert.alert('שגיאה', 'לא נוכל לשלוח הודעה');
    } finally {
      setIsSending(false);
    }
  };

  const handlePressEnter = () => {
    sendMessage();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={100}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{targetUsername || 'שיחה'}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => setTargetUser(null)}>
          <Text style={styles.backText}>בטל</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={messages}
        renderItem={({ item }) => {
          const isFromUser = item.from_user_id === user?.id;
          const bubbleStyle = isFromUser ? styles.myMessage : styles.otherMessage;
          const textColor = isFromUser ? '#fff' : '#f1f5f9';

          return (
            <View key={item.id} style={[styles.messageContainer, bubbleStyle]}>
              <Text style={[styles.myMessageText, textColor]}>{item.content}</Text>
            </View>
          );
        }}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        inverted
      />

      <View style={styles.inputContainer}>
        <TextInput
          placeholder="הקלד הודעה..."
          placeholderTextColor="#94a3b8"
          value={newMessage}
          onChangeText={setNewMessage}
          style={styles.input}
          returnKeyType="send"
          onSubmit={() => sendMessage()}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage} disabled={isSending}>
          {isSending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.sendBtnText}>שלח</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: {
    padding: 20,
    backgroundColor: '#1e293b',
    direction: 'rtl',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderColor: '#334155',
  },
  headerTitle: { fontSize: 20, fontWeight: '600', color: '#f1f5f9', textAlign: 'right' },
  backBtn: { padding: 8 },
  backText: { color: '#6366f1', fontWeight: '500' },
  listContainer: { padding: 20 },
  messageContainer: { marginBottom: 12, alignSelf: isFromUser ? 'flex-end' : 'flex-start' },
  myMessage: { maxWidth: '70%', backgroundColor: '#3b82f6' },
  otherMessage: { maxWidth: '70%', backgroundColor: '#334155' },
  myMessageText: { padding: 10, fontSize: 14 },
  otherMessageText: { padding: 10, fontSize: 14 },
  inputContainer: { padding: 20, direction: 'rtl' },
  input: { width: '80%', height: 50, backgroundColor: '#1e293b', borderRadius: 12, paddingHorizontal: 16, color: '#f1f5f9' },
  sendBtn: { backgroundColor: '#6366f1', padding: 12, borderRadius: 12, marginLeft: 8 },
  sendBtnText: { color: 'white', fontWeight: '500' },
});
