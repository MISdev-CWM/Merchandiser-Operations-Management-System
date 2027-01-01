import { Redirect, Tabs } from 'expo-router';
import { ClipboardCheck, Compass, UserRound } from 'lucide-react-native';
import { Platform } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { theme } from '@/constants/theme';

export default function TabLayout() {
  const { session, loading } = useAuth();
  if (loading) return null;
  if (!session) return <Redirect href="/sign-in" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.color.forest,
        tabBarInactiveTintColor: theme.color.muted,
        tabBarStyle: {
          height: Platform.OS === 'ios' ? 86 : 68,
          paddingTop: 9,
          paddingBottom: Platform.OS === 'ios' ? 24 : 9,
          borderTopColor: theme.color.line,
          backgroundColor: theme.color.paper,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, size }) => <ClipboardCheck color={color} size={size} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="field"
        options={{
          title: 'Field',
          tabBarIcon: ({ color, size }) => <Compass color={color} size={size} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} strokeWidth={2} />,
        }}
      />
    </Tabs>
  );
}
