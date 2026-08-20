import { ActionCard } from '@/components/ActionCard';
import { Atmosphere } from '@/components/Atmosphere';
import { BrandMark } from '@/components/BrandMark';
import { Screen } from '@/components/Screen';
import { FadeUp } from '@/motion';
import { useIsDesktop } from '@/layout';
import { colors, fonts, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  const desktop = useIsDesktop();

  return (
    <Atmosphere>
      <Screen>
        {!desktop ? (
          <View style={styles.header}>
            <BrandMark size="sm" />
            <Pressable style={styles.iconBtn} onPress={() => router.push('/categories')}>
              <Ionicons name="grid-outline" size={18} color={colors.foreground} />
            </Pressable>
          </View>
        ) : null}

        <FadeUp>
          <Text style={styles.hello}>Where are you in the build?</Text>
          <Text style={styles.sub}>
            Pick up your current project, or start planning the next stage — Wenestu keeps track
            of the details so you don't have to.
          </Text>
        </FadeUp>

        <FadeUp delay={80}>
          <View style={[styles.reminder, desktop && styles.reminderWide]}>
            <View style={styles.reminderIcon}>
              <Ionicons name="notifications" size={16} color={colors.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reminderTitle}>Waterproof the terrace before monsoon</Text>
              <Text style={styles.reminderBody}>Structure stage · Whitefield villa</Text>
            </View>
          </View>
        </FadeUp>

        {/* One clear next step, not eight equal boxes */}
        <FadeUp delay={120}>
          <Link href="/projects/new" asChild>
            <Pressable style={({ pressed }) => [styles.hero, pressed && styles.heroPressed]}>
              <View style={styles.heroTab} />
              <View style={styles.heroRow}>
                <View style={styles.heroCopy}>
                  <Text style={styles.heroKicker}>Start here</Text>
                  <Text style={styles.heroTitle}>Create a new home</Text>
                  <Text style={styles.heroDesc}>
                    A short wizard turns your plot, budget and stage into a working construction
                    roadmap.
                  </Text>
                </View>
                <View style={styles.heroIcon}>
                  <Ionicons name="arrow-forward" size={20} color={colors.foreground} />
                </View>
              </View>
            </Pressable>
          </Link>
        </FadeUp>

        <Text style={styles.gridLabel}>Or jump to</Text>
        <View style={[styles.grid, desktop && styles.gridDesktop]}>
          <ActionCard
            href="/projects"
            title="Continue a project"
            description="Pick up where you left off on your build"
            icon="folder-open"
            accent={colors.accent}
            wide={desktop}
          />
          <ActionCard
            href="/companion"
            title="Ask Wenestu"
            description="21 modules to catch costly mistakes before they happen"
            icon="hardware-chip"
            accent={colors.primary}
            wide={desktop}
          />
          <ActionCard
            href="/companion/forgetting"
            title="What am I forgetting?"
            description="Internet conduits, EV charging, waterproofing…"
            icon="bulb"
            accent="#C9A15A"
            wide={desktop}
          />
          <ActionCard
            href="/inspiration"
            title="Browse inspiration"
            description="Real rooms, sorted by style and budget"
            icon="images"
            accent="#8E7BA6"
            wide={desktop}
          />
          <ActionCard
            href="/projects/new"
            title="Get a quick estimate"
            description="Choose a few services for a focused cost range"
            icon="calculator"
            accent="#C2694F"
            wide={desktop}
          />
          <ActionCard
            href="/vendors"
            title="Find people to hire"
            description="Vendors ranked by stage, budget and city"
            icon="people"
            accent="#7FA06B"
            wide={desktop}
          />
        </View>

        <FadeUp delay={200}>
          <View style={styles.footerNote}>
            <Text style={styles.footerText}>
              Stuck on a decision?{' '}
              <Link href="/companion" style={styles.footerLink}>
                Talk it through with Wenestu
              </Link>
            </Text>
          </View>
        </FadeUp>
      </Screen>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.cardSolid,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hello: {
    color: colors.foreground,
    fontFamily: fonts.sansExtra,
    fontSize: 27,
    letterSpacing: -0.6,
    lineHeight: 33,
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
  reminder: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(214,164,69,0.08)',
    borderColor: 'rgba(214,164,69,0.2)',
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  reminderWide: { maxWidth: 720 },
  reminderIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(214,164,69,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderTitle: {
    color: colors.foreground,
    fontFamily: fonts.sansBold,
    fontSize: 14,
  },
  reminderBody: { color: colors.muted, fontFamily: fonts.sans, fontSize: 12, marginTop: 2 },

  hero: {
    borderRadius: radii.xl,
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    overflow: 'hidden',
  },
  heroPressed: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  heroTab: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.primary,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  heroCopy: { flex: 1 },
  heroKicker: {
    fontFamily: fonts.sansSemi,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 6,
  },
  heroTitle: {
    fontFamily: fonts.sansExtra,
    fontSize: 21,
    letterSpacing: -0.4,
    color: colors.foreground,
    marginBottom: 6,
  },
  heroDesc: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.muted },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  gridLabel: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    color: colors.muted,
    marginBottom: 12,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridDesktop: { gap: 16 },
  footerNote: {
    marginTop: spacing.xl,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: spacing.md,
    alignItems: 'center',
  },
  footerText: {
    color: colors.muted,
    fontFamily: fonts.sans,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
  footerLink: {
    color: colors.primary,
    fontFamily: fonts.sansSemi,
    textDecorationLine: 'underline',
  },
});
