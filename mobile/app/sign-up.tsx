import { useAuth } from '@/auth';
import { AuthScreen } from '@/components/AuthScreen';
import { colors, radii } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

/**
 * Visual parity with Clerk <SignUp /> on byoh-web (gradient + dark card).
 * Dev auth: any submit enters the app until Clerk Expo keys are wired.
 */
export default function SignUpScreen() {
  const { enterApp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const submit = () => {
    enterApp();
    router.replace('/home');
  };

  return (
    <AuthScreen
      title="Create your account"
      subtitle="Welcome! Please fill in the details to get started."
      footer={
        <Pressable onPress={() => router.push('/sign-in')}>
          <Text style={styles.switch}>
            Already have an account? <Text style={styles.switchLink}>Sign in</Text>
          </Text>
        </Pressable>
      }
    >
      <Pressable style={styles.oauth} onPress={submit}>
        <Ionicons name="logo-google" size={18} color="#fff" />
        <Text style={styles.oauthText}>Continue with Google</Text>
      </Pressable>

      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>or</Text>
        <View style={styles.line} />
      </View>

      <Field label="Full name" value={name} onChangeText={setName} placeholder="Your name" />
      <Field
        label="Email address"
        value={email}
        onChangeText={setEmail}
        placeholder="Enter your email address"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        secureTextEntry
      />

      <Pressable onPress={submit} style={styles.submitWrap}>
        <LinearGradient colors={['#7c3aed', '#4f46e5']} style={styles.submit}>
          <Text style={styles.submitText}>Continue</Text>
        </LinearGradient>
      </Pressable>

      <Text style={styles.legal}>
        By continuing, you agree to BYOH's Terms of Service and Privacy Policy.
      </Text>
    </AuthScreen>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor="#71717a"
        secureTextEntry={props.secureTextEntry}
        keyboardType={props.keyboardType}
        autoCapitalize={props.autoCapitalize}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  oauth: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: radii.md,
    paddingVertical: 14,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  oauthText: { color: '#fafafa', fontWeight: '600', fontSize: 14 },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 18,
  },
  line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.12)' },
  or: { color: '#71717a', fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  field: { gap: 6, marginBottom: 14 },
  label: { color: '#e4e4e7', fontSize: 13, fontWeight: '600' },
  input: {
    backgroundColor: '#09090b',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: '#fafafa',
    fontSize: 15,
  },
  submitWrap: { marginTop: 6, borderRadius: 10, overflow: 'hidden' },
  submit: { paddingVertical: 14, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  legal: {
    color: '#71717a',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 14,
  },
  switch: { color: colors.muted, textAlign: 'center', fontSize: 14 },
  switchLink: { color: '#a78bfa', fontWeight: '700' },
});
