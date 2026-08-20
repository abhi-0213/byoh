import { Atmosphere } from '@/components/Atmosphere';
import { Screen } from '@/components/Screen';
import { FadeUp } from '@/motion';
import { useIsDesktop } from '@/layout';
import { COMPANION_MODULES } from '@/mock-data';
import { colors, fonts, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  map: 'map',
  notifications: 'notifications',
  bulb: 'bulb',
  calculator: 'calculator',
  scan: 'scan',
  pulse: 'pulse',
  cash: 'cash',
  compass: 'compass',
  people: 'people',
  school: 'school',
  images: 'images',
  'document-text': 'document-text',
};

export default function CompanionScreen() {
  const desktop = useIsDesktop();

  return (
    <Atmosphere>
      <Screen>
        <FadeUp>
          <Text style={styles.kicker}>Wenestu</Text>
          <Text style={styles.title}>AI Companion Hub</Text>
          <Text style={styles.sub}>
            Twelve focused modules — each one built around a single question a homeowner usually
            asks too late.
          </Text>
        </FadeUp>

        <FadeUp delay={60}>
          <View style={styles.banner}>
            <Ionicons name="sparkles" size={18} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Not a chatbot — a checklist that thinks</Text>
              <Text style={styles.bannerBody}>
                Every module here exists to catch one specific, expensive mistake before it's made.
              </Text>
            </View>
          </View>
        </FadeUp>

        <Text style={styles.gridLabel}>All modules</Text>
        <View style={[styles.grid, desktop && styles.gridDesktop]}>
          {COMPANION_MODULES.map((mod, i) => (
            <FadeUp
              key={mod.id}
              delay={80 + i * 40}
              style={[styles.cardWrap, desktop && styles.cardWrapDesktop]}
            >
              <Pressable
                onPress={() => {
                  if (mod.id === 'forgetting') router.push('/companion/forgetting');
                  else if (mod.id === 'dream') router.push('/inspiration');
                  else if (mod.scope === 'global') router.push('/projects');
                  else router.push('/projects/1');
                }}
                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              >
                <View style={[styles.tab, { backgroundColor: mod.colors[0] }]} />
                <View style={styles.cardTop}>
                  <Ionicons
                    name={iconMap[mod.icon] ?? 'sparkles'}
                    size={17}
                    color={mod.colors[0]}
                  />
                  <Text style={styles.scope}>{mod.scope}</Text>
                </View>
                <Text style={styles.cardTitle}>{mod.title}</Text>
                <Text style={styles.cardDesc}>{mod.description}</Text>
              </Pressable>
            </FadeUp>
          ))}
        </View>
      </Screen>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  kicker: {
    color: colors.primary,
    fontFamily: fonts.sansSemi,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.foreground,
    fontFamily: fonts.sansExtra,
    fontSize: 30,
    letterSpacing: -0.6,
    marginTop: 6,
  },
  sub: {
    color: colors.muted,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: spacing.lg,
    maxWidth: 560,
  },
  banner: {
    flexDirection: 'row',
    gap: 12,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primaryMuted,
    marginBottom: spacing.xl,
  },
  bannerTitle: {
    fontFamily: fonts.sansSemi,
    fontSize: 14,
    color: colors.foreground,
    marginBottom: 4,
  },
  bannerBody: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.muted },
  gridLabel: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    color: colors.foreground,
    marginBottom: 14,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridDesktop: { gap: 14 },
  cardWrap: { flexBasis: '47%', flexGrow: 1, minWidth: 150 },
  cardWrapDesktop: { flexBasis: '30%', minWidth: 220, maxWidth: 360 },
  card: {
    borderRadius: radii.lg,
    padding: spacing.md,
    paddingTop: spacing.md + 3,
    minHeight: 148,
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    gap: 6,
  },
  cardPressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
  tab: {
    position: 'absolute',
    top: 0,
    left: 14,
    width: 28,
    height: 3,
    borderRadius: 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    color: colors.foreground,
    fontFamily: fonts.sansBold,
    fontSize: 15,
    letterSpacing: -0.2,
  },
  cardDesc: {
    color: colors.muted,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
  },
  scope: {
    color: colors.muted,
    fontFamily: fonts.sansSemi,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
