import { ClipboardCheck, MapPinned, PackageCheck, ShieldAlert } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { theme } from '@/constants/theme';

const fieldAreas = [
  { title: 'Store visits', detail: 'Visit schedules and store check-ins', permission: 'visits:', Icon: MapPinned },
  { title: 'Merchandising', detail: 'Shelf standards and execution checks', permission: 'merchandising:', Icon: PackageCheck },
  { title: 'Attendance', detail: 'Field attendance and work hours', permission: 'attendance:', Icon: ClipboardCheck },
];

export default function FieldScreen() {
  const { session } = useAuth();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>ON THE GROUND</Text>
      <Text style={styles.title}>Field areas</Text>
      <Text style={styles.subtitle}>Your role access is shown below. Operational records are not available in the connected API yet.</Text>
      <View style={styles.notice}><ShieldAlert size={18} color={theme.color.coral} /><Text style={styles.noticeText}>No visit, attendance, or merchandising data is stored or simulated in this app.</Text></View>
      <View style={styles.list}>
        {fieldAreas.map(({ title, detail, permission, Icon }) => {
          const granted = session?.permissions.some((item) => item.startsWith(permission)) ?? false;
          return (
            <View key={permission} style={styles.row}>
              <View style={styles.iconBox}><Icon size={19} color={theme.color.forestLight} strokeWidth={2} /></View>
              <View style={styles.info}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.detail}>{detail}</Text></View>
              <View style={[styles.badge, granted ? styles.granted : styles.denied]}><Text style={[styles.badgeText, granted ? styles.grantedText : styles.deniedText]}>{granted ? 'ACCESS' : 'NO ACCESS'}</Text></View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.color.canvas },
  content: { paddingHorizontal: 22, paddingTop: 32, paddingBottom: 28 },
  kicker: { color: theme.color.forestLight, fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  title: { color: theme.color.ink, fontSize: 29, fontWeight: '800', marginTop: 7 },
  subtitle: { color: theme.color.muted, fontSize: 14, lineHeight: 21, marginTop: 7 },
  notice: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, marginTop: 23, borderRadius: theme.radius.medium, backgroundColor: '#EAF2FB', borderWidth: 1, borderColor: '#D5E4F4' },
  noticeText: { flex: 1, color: '#385A78', fontSize: 12, lineHeight: 18 },
  list: { marginTop: 22, backgroundColor: theme.color.paper, borderRadius: theme.radius.medium, paddingHorizontal: 14, borderWidth: 1, borderColor: theme.color.line },
  row: { minHeight: 79, flexDirection: 'row', alignItems: 'center', gap: 11, borderBottomWidth: 1, borderBottomColor: '#EDF0ED' },
  iconBox: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EAF2FB', alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  rowTitle: { color: theme.color.ink, fontSize: 13, fontWeight: '700' },
  detail: { color: theme.color.muted, fontSize: 10, marginTop: 4 },
  badge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 5 },
  granted: { backgroundColor: '#EAF2FB' },
  denied: { backgroundColor: '#F0F4F8' },
  badgeText: { fontSize: 8, fontWeight: '900' },
  grantedText: { color: theme.color.forestLight },
  deniedText: { color: theme.color.muted },
});