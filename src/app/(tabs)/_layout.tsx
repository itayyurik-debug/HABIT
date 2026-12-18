import React from 'react';
import { View, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { Home, Users, Trophy, User } from 'lucide-react-native';
import ErrorBoundary from '../../components/ErrorBoundary';

export default function TabsLayout() {
  return (
    <ErrorBoundary fallback={<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}><Text style={{ color: '#64748b' }}>שגיאה</Text><Text style={{ color: '#94a3b8', fontSize: 14 }}>אירעה שגיאה בהפעלת האפליקציה. ננסה שוב...</Text></View>}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#0f172a',
            borderTopColor: '#1e293b',
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
            flexDirection: 'row-reverse', // RTL tab bar
          },
          tabBarActiveTintColor: '#6366f1',
          tabBarInactiveTintColor: '#64748b',
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="habits"
          options={{
            title: 'הרגלים',
            tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="social"
          options={{
            title: 'קהילה',
            tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="challenges"
          options={{
            title: 'אתגרים',
            tabBarIcon: ({ color, size }) => <Trophy color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'פרופיל',
            tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
          }}
        />
      </Tabs>
    </ErrorBoundary>
  );
}
