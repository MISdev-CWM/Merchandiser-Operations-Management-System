import { router } from 'expo-router';
import { ArrowUpRight, BadgeCheck, CalendarDays, ChevronRight, MapPin, ShieldCheck } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { theme } from '@/constants/theme';

const modules = [
  { title: 'Store visits', prefix: 'visits:' },
  { title: 'Shelf checks', prefix: 'merchandising:' },
  { title: 'Attendance', prefix: 'attendance:' },
];

function dateLabel() {
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
}

export default function TodayScreen() {
  const { session } = useAuth();
  const firstName = session?.user.fullName?.trim().split(/\s+/)[0] || 'there';
  const activeModules = modules.filter((item) => session?.permissions.some((permission) => permission.startsWith(item.prefix))).length;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.topline}>
        <View style={styles.brandLine}><View style={styles.brandDot} /><Text style={styles.brand}>FIELDWORK</Text></View>
        <View style={styles.liveTag}><View style={styles.liveDot} /><Text style={styles.liveText}>ACCOUNT ACTIVE</Text></View>
      </View>
      <Text style={styles.date}>{dateLabel()}</Text>
      <Text style={styles.greeting}>Good day, {firstName}.</Text>
      <Text style={styles.subheading}>Here’s your field workspace at a glance.</Text>

      <View style={styles.hero}>
        <View style={styles.heroOrb} />
        <View style={styles.heroTop}>
          <View><Text style={styles.heroEyebrow}>YOUR FIELD DAY</Text><Text style={styles.heroTitle}>Ready when{ '\n' }you are.</Text></View>
          <View style={styles.heroIcon}><MapPin size={20} color={theme.color.forest} strokeWidth={2.2} /></View>
        </View>
        <View style={styles.heroDivider} />
        <View style={styles.heroBottom}>
          <View style={styles.heroMetric}><Text style={styles.metricLabel}>DIVISIONS</Text><Text style={styles.metricValue}>{session?.assignedDivisions?.length ? session.assignedDivisions.join(' · ') : 'All divisions'}</Text></View>
          <View style={styles.heroMetric}><Text style={styles.metricLabel}>FIELD ACCESS</Text><Text style={styles.metricValue}>{activeModules} of {modules.length} areas</Text></View>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View><Text style={styles.kicker}>YOUR WORKSPACE</Text><Text style={styles.sectionTitle}>Field areas</Text></View>
        <Pressable style={styles.textAction} onPress={() => router.push('/(tabs)/field')} accessibilityRole="button"><Text style={styles.textActionLabel}>View all</Text><ArrowUpRight size={15} color={theme.color.forestLight} /></Pressable>
      </View>
      <View style={styles.moduleList}>
        {modules.map((item, index) => {
          const granted = session?.permissions.some((permission) => permission.startsWith(item.prefix)) ?? false;
          return (
            <Pressable key={item.prefix} style={({ pressed }) => [styles.moduleRow, index === modules.length - 1 && styles.lastRow, pressed && styles.pressed]} onPress={() => router.push('/(tabs)/field')}>
              <View style={[styles.moduleIcon, granted ? styles.moduleIconGranted : styles.moduleIconMuted]}>{granted ? <BadgeCheck size={18} color={theme.color.forestLight} /> : <CalendarDays size={18} color={theme.color.muted} />}</View>
              <View style={styles.moduleText}><Text style={styles.moduleTitle}>{item.title}</Text><Text style={styles.moduleNote}>{granted ? 'Access granted · records unavailable' : 'Not included in your access'}</Text></View>
              <ChevronRight size={18} color="#89958E" />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.notice}><ShieldCheck size={18} color={theme.color.forestLight} /><Text style={styles.noticeText}>Your signed-in account and access are current. Field records will appear here when the operations services are connected.</Text></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.color.canvas },
  content: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 28 },
  topline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.color.coral },
  brand: { color: theme.color.ink, fontSize: 12, fontWeight: '900', letterSpacing: 0.8 },
  liveTag: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 9, backgroundColor: '#EAF2FB', borderRadius: 20 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: theme.color.forestLight },
  liveText: { color: theme.color.forestLight, fontSize: 9, fontWeight: '800' },
  date: { color: theme.color.forestLight, fontSize: 12, fontWeight: '700', marginTop: 30 },
  greeting: { color: theme.color.ink, fontSize: 29, lineHeight: 36, fontWeight: '800', marginTop: 5 },
  subheading: { color: theme.color.muted, fontSize: 14, marginTop: 4 },
  hero: { overflow: 'hidden', backgroundColor: theme.color.forest, borderRadius: theme.radius.large, padding: 21, marginTop: 24 },
  heroOrb: { position: 'absolute', width: 210, height: 210, borderRadius: 105, right: -78, top: -105, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroEyebrow: { color: theme.color.mint, fontSize: 9, fontWeight: '800', letterSpacing: 1.3 },
  heroTitle: { color: '#FFFFFF', fontSize: 26, lineHeight: 30, fontWeight: '800', marginTop: 8 },
  heroIcon: { width: 41, height: 41, backgroundColor: theme.color.mint, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  heroDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.18)', marginTop: 20, marginBottom: 15 },
  heroBottom: { flexDirection: 'row', gap: 24 },
  heroMetric: { flex: 1 },
  metricLabel: { color: 'rgba(255,255,255,0.58)', fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  metricValue: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', marginTop: 6 },
  sectionHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 30, marginBottom: 12 },
  kicker: { color: theme.color.forestLight, fontSize: 9, fontWeight: '800', letterSpacing: 1.3 },
  sectionTitle: { color: theme.color.ink, fontSize: 20, fontWeight: '800', marginTop: 4 },
  textAction: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingVertical: 5 },
  textActionLabel: { color: theme.color.forestLight, fontSize: 12, fontWeight: '700' },
  moduleList: { backgroundColor: theme.color.paper, borderRadius: theme.radius.medium, paddingHorizontal: 14, borderWidth: 1, borderColor: theme.color.line },
  moduleRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#EDF0ED', gap: 11 },
  lastRow: { borderBottomWidth: 0 },
  moduleIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  moduleIconGranted: { backgroundColor: '#EAF2FB' },
  moduleIconMuted: { backgroundColor: '#F0F4F8' },
  moduleText: { flex: 1 },
  moduleTitle: { color: theme.color.ink, fontSize: 13, fontWeight: '700' },
  moduleNote: { color: theme.color.muted, fontSize: 10, marginTop: 4 },
  pressed: { opacity: 0.7 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingHorizontal: 2, marginTop: 18 },
  noticeText: { flex: 1, color: theme.color.muted, fontSize: 11, lineHeight: 17 },
});
