import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { theme } from '@/constants/theme';

export default function EntryRoute() {
  const { session, loading } = useAuth();
  if (loading) {
    return <View style={styles.container}><ActivityIndicator color={theme.color.forest} /></View>;
  }
  return <Redirect href={session ? '/(tabs)' : '/sign-in'} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.color.canvas },
});