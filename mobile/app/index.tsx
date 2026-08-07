import { Atmosphere } from '@/components/Atmosphere';
import { BrandMark } from '@/components/BrandMark';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const features = [
  { icon: 'sparkles' as const, title: 'Wenestu AI', body: 'Architect, engineer & PM in one companion' },
  { icon: 'shield-checkmark' as const, title: 'Verified vendors', body: 'Book trusted pros across 19+ categories' },
  { icon: 'calculator' as const, title: 'Smart estimates', body: 'INR budgets tuned for Indian construction' },
];

export default function LandingScreen() {
  const insets = useSafeAreaInsets();

  return (
    <Atmosphere>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 40, paddingHorizontal: spacing.lg }}>
        <BrandMark size="lg" />
        <Text style={styles.kicker}>Construction planning, not just a marketplace</Text>
        <Text style={styles.hero}>
          Build your own home with AI that prevents costly mistakes.
        </Text>
        <Text style={styles.sub}>
          BYOH helps Indian homeowners design, estimate, plan and complete builds — Wenestu advises, verified vendors execute.
        </Text>

        <Pressable onPress={() => router.replace('/(tabs)/home')} style={styles.ctaWrap}>
          <LinearGradient colors={['#6366f1', '#7c3aed']} style={styles.cta}>
            <Text style={styles.ctaText}>Enter BYOH</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.white} />
          </LinearGradient>
        </Pressable>

        <View style={styles.featureList}>
          {features.map((f) => (
            <View key={f.title} style={styles.feature}>
              <View style={styles.featureIcon}>
                <Ionicons name={f.icon} size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureBody}>{f.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  kicker: {
    marginTop: spacing.xl,
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  hero: {
    marginTop: spacing.sm,
    color: colors.foreground,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  sub: {
    marginTop: spacing.md,
    color: colors.muted,
    fontSize: 16,
    lineHeight: 24,
  },
  ctaWrap: { marginTop: spacing.xl },
  cta: {
    borderRadius: radii.lg,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  featureList: { marginTop: spacing.xl, gap: 12 },
  feature: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'center',
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: { color: colors.foreground, fontWeight: '700', fontSize: 15 },
  featureBody: { color: colors.muted, fontSize: 13, marginTop: 2 },
});
