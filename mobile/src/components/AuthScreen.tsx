import { colors, fonts, radii, spacing } from '@/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FadeUp } from '@/motion';

/** Centered dark card on atmospheric gradient — Clerk parity, elevated craft */
export function AuthScreen({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['rgba(99,102,241,0.28)', 'rgba(9,9,11,0.2)', '#09090b']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <FadeUp>
            <Pressable onPress={() => router.replace('/')} style={styles.brandRow}>
              <LinearGradient colors={['#6366f1', '#7c3aed']} style={styles.logo}>
                <Text style={styles.logoText}>B</Text>
              </LinearGradient>
              <View>
                <Text style={styles.brand}>BYOH</Text>
                <Text style={styles.brandSub}>Build Your Own Home</Text>
              </View>
            </Pressable>
          </FadeUp>

          <FadeUp delay={100}>
            <View style={styles.card}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
              {children}
              <View style={styles.footer}>{footer}</View>
            </View>
          </FadeUp>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: '#fff', fontFamily: fonts.brand, fontSize: 18 },
  brand: { color: '#fff', fontFamily: fonts.brand, fontSize: 22, letterSpacing: -0.3 },
  brandSub: { color: colors.muted, fontFamily: fonts.sans, fontSize: 11, marginTop: 1 },
  card: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    backgroundColor: colors.cardSolid,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 28,
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 30px 60px rgba(0,0,0,0.45)' } as object)
      : {}),
  },
  title: {
    color: colors.foreground,
    fontFamily: fonts.sansBold,
    fontSize: 22,
    letterSpacing: -0.3,
  },
  subtitle: {
    color: colors.muted,
    fontFamily: fonts.sans,
    fontSize: 14,
    marginTop: 6,
    marginBottom: 22,
    lineHeight: 20,
  },
  footer: {
    marginTop: 20,
    paddingTop: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
