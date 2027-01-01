import { useState } from 'react';
import { router } from 'expo-router';
import { ArrowRight, Eye, EyeOff, LockKeyhole, MapPinned } from 'lucide-react-native';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { theme } from '@/constants/theme';

export default function SignInScreen() {
  const { signIn } = useAuth();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSignIn() {
    if (!login.trim() || !password) {
      setError('Enter your username or email and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await signIn(login.trim(), password);
      router.replace('/(tabs)');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.brandRow}>
          <View style={styles.brandMark}><MapPinned size={21} color={theme.color.forest} strokeWidth={2.2} /></View>
          <View><Text style={styles.brand}>FIELDWORK</Text><Text style={styles.brandCaption}>MERCHANDISER OPERATIONS</Text></View>
        </View>

        <View style={styles.intro}>
          <Text style={styles.kicker}>YOUR FIELD DAY, CONNECTED</Text>
          <Text style={styles.title}>Good work,{ '\n' }well in hand.</Text>
          <Text style={styles.description}>Sign in to see your account, assignments, and field access.</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Sign in</Text>
          <Text style={styles.helper}>Use your work username or email.</Text>
          <Text style={styles.label}>Username or email</Text>
          <TextInput
            value={login}
            onChangeText={setLogin}
            style={styles.input}
            placeholder="name@company.com"
            placeholderTextColor="#89958E"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            keyboardType="email-address"
            returnKeyType="next"
          />
          <Text style={[styles.label, styles.passwordLabel]}>Password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              style={[styles.input, styles.passwordInput]}
              placeholder="Your password"
              placeholderTextColor="#89958E"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="current-password"
              returnKeyType="go"
              onSubmitEditing={() => void handleSignIn()}
            />
            <Pressable onPress={() => setShowPassword((value) => !value)} style={styles.eyeButton} accessibilityRole="button" accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={19} color={theme.color.muted} /> : <Eye size={19} color={theme.color.muted} />}
            </Pressable>
          </View>
          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          <Pressable onPress={() => void handleSignIn()} disabled={busy} style={({ pressed }) => [styles.submit, pressed && styles.pressed, busy && styles.disabled]}>
            <Text style={styles.submitText}>{busy ? 'Signing in…' : 'Sign in'}</Text>
            {!busy && <ArrowRight size={18} color="#FFFFFF" />}
          </Pressable>
          <View style={styles.privacy}><LockKeyhole size={15} color={theme.color.forestLight} /><Text style={styles.privacyText}>Private workspace · Authorized access only</Text></View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 28, paddingBottom: 30, justifyContent: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  brandMark: { width: 43, height: 43, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.color.mint },
  brand: { color: theme.color.ink, fontSize: 14, fontWeight: '900', letterSpacing: 0.8 },
  brandCaption: { color: theme.color.muted, fontSize: 9, fontWeight: '700', marginTop: 3 },
  intro: { marginTop: 48, marginBottom: 32 },
  kicker: { color: theme.color.forestLight, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: theme.color.ink, fontSize: 39, lineHeight: 43, fontWeight: '800', marginTop: 11 },
  description: { color: theme.color.muted, fontSize: 15, lineHeight: 23, marginTop: 13, maxWidth: 340 },
  form: { backgroundColor: theme.color.paper, borderRadius: theme.radius.large, padding: 21, borderWidth: 1, borderColor: theme.color.line },
  sectionTitle: { color: theme.color.ink, fontSize: 21, fontWeight: '800' },
  helper: { color: theme.color.muted, fontSize: 13, marginTop: 5, marginBottom: 22 },
  label: { color: theme.color.ink, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  input: { height: 50, borderWidth: 1, borderColor: theme.color.line, borderRadius: theme.radius.small, paddingHorizontal: 14, color: theme.color.ink, fontSize: 15, backgroundColor: '#FCFDFC' },
  passwordLabel: { marginTop: 17 },
  passwordWrap: { position: 'relative', justifyContent: 'center' },
  passwordInput: { paddingRight: 48 },
  eyeButton: { position: 'absolute', right: 0, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  error: { marginTop: 13, padding: 11, borderRadius: 8, overflow: 'hidden', color: theme.color.danger, backgroundColor: theme.color.dangerBg, fontSize: 13, lineHeight: 19 },
  submit: { minHeight: 51, marginTop: 21, borderRadius: 9, backgroundColor: theme.color.lime, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  submitText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.6 },
  privacy: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18 },
  privacyText: { color: theme.color.muted, fontSize: 11, fontWeight: '600' },
});