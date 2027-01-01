import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LogOut, Mail, MapPinned, ShieldCheck, UserRound } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { theme } from '@/constants/theme';

function roleName(role: string) {
  return role.split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export default function AccountScreen() {
  const { session, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const user = session?.user;

  function confirmSignOut() {
    if (busy) return;
    Alert.alert('Sign out?', 'You will need your work credentials to sign in again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => { void handleSignOut(); } },
    ]);
  }

  async function handleSignOut() {
    setBusy(true);
    await signOut();
    setBusy(false);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>YOUR DETAILS</Text>
      <Text style={styles.title}>Account</Text>
      <View style={styles.profile}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{user?.fullName?.trim().charAt(0).toUpperCase() || 'M'}</Text></View>
        <Text style={styles.name}>{user?.fullName || 'Merchandiser'}</Text>
        <Text style={styles.role}>{roleName(session?.role || 'merchandiser')}</Text>
        <View style={styles.status}><View style={styles.statusDot} /><Text style={styles.statusText}>{user?.isActive === false ? 'Inactive account' : 'Active account'}</Text></View>
      </View>
      <View style={styles.details}>
        <View style={styles.detailRow}><View style={styles.detailIcon}><Mail size={17} color={theme.color.forestLight} /></View><View style={styles.detailContent}><Text style={styles.label}>EMAIL</Text><Text style={styles.value}>{user?.email || 'Not provided'}</Text></View></View>
        <View style={styles.detailRow}><View style={styles.detailIcon}><MapPinned size={17} color={theme.color.forestLight} /></View><View style={styles.detailContent}><Text style={styles.label}>ASSIGNED DIVISIONS</Text><Text style={styles.value}>{session?.assignedDivisions?.length ? session.assignedDivisions.join(', ') : 'All divisions'}</Text></View></View>
        <View style={[styles.detailRow, styles.lastDetailRow]}><View style={styles.detailIcon}><ShieldCheck size={17} color={theme.color.forestLight} /></View><View style={styles.detailContent}><Text style={styles.label}>ACCESS GRANTS</Text><Text style={styles.value}>{session?.permissions.length || 0} permissions</Text></View></View>
      </View>
      <View style={styles.securityNote}><UserRound size={17} color={theme.color.forestLight} /><Text style={styles.securityText}>Your account and permissions are managed by your organization.</Text></View>
      <Pressable onPress={confirmSignOut} disabled={busy} style={({ pressed }) => [styles.signOut, pressed && styles.pressed, busy && styles.disabled]} accessibilityRole="button">
        <LogOut size={17} color={theme.color.danger} /><Text style={styles.signOutText}>{busy ? 'Signing out…' : 'Sign out'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.color.canvas },
  content: { paddingHorizontal: 22, paddingTop: 32, paddingBottom: 36 },
  kicker: { color: theme.color.forestLight, fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  title: { color: theme.color.ink, fontSize: 29, fontWeight: '800', marginTop: 7, marginBottom: 22 },
  profile: { alignItems: 'center', paddingVertical: 22, borderRadius: theme.radius.large, backgroundColor: theme.color.forest },
  avatar: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.color.mint },
  avatarText: { color: theme.color.forest, fontSize: 24, fontWeight: '800' },
  name: { color: '#FFFFFF', fontSize: 19, fontWeight: '800', marginTop: 12 },
  role: { color: 'rgba(255,255,255,0.66)', fontSize: 12, marginTop: 3 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 13, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 15 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: theme.color.mint },
  statusText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  details: { marginTop: 17, backgroundColor: theme.color.paper, borderRadius: theme.radius.medium, paddingHorizontal: 15, borderWidth: 1, borderColor: theme.color.line },
  detailRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#EDF0ED' },
  lastDetailRow: { borderBottomWidth: 0 },
  detailIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EAF2FB' },
  detailContent: { flex: 1 },
  label: { color: theme.color.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.7 },
  value: { color: theme.color.ink, fontSize: 13, fontWeight: '700', marginTop: 4 },
  securityNote: { flexDirection: 'row', gap: 9, alignItems: 'center', paddingHorizontal: 2, marginTop: 18 },
  securityText: { flex: 1, color: theme.color.muted, fontSize: 11, lineHeight: 16 },
  signOut: { minHeight: 49, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: '#E9C9C1', backgroundColor: '#FFF8F6', borderRadius: 10, marginTop: 26 },
  signOutText: { color: theme.color.danger, fontSize: 13, fontWeight: '800' },
  pressed: { opacity: 0.74 },
  disabled: { opacity: 0.55 },
});