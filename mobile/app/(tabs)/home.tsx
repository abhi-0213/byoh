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
          <Text style={styles.hello}>What would you like to do today?</Text>
          <Text style={styles.sub}>
            Wenestu — your AI Architect, Civil Engineer, Interior Designer & Project Manager in one.
          </Text>
        </FadeUp>

        <FadeUp delay={80}>
          <View style={[styles.reminder, desktop && styles.reminderWide]}>
            <View style={styles.reminderIcon}>
              <Ionicons name="notifications" size={16} color={colors.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reminderTitle}>Waterproof terrace before monsoon</Text>
              <Text style={styles.reminderBody}>Structure stage · Whitefield villa</Text>
            </View>
          </View>
        </FadeUp>

        <View style={[styles.grid, desktop && styles.gridDesktop]}>
          <ActionCard
            href="/companion"
            title="AI Companion Hub"
            description="21 intelligent modules to avoid costly construction mistakes"
            icon="hardware-chip"
            accent="#6366f1"
            wide={desktop}
          />
          <ActionCard
            href="/projects/new"
            title="Create New Home"
            description="Start a guided wizard — auto-generates your construction roadmap"
            icon="home"
            accent="#8b5cf6"
            wide={desktop}
          />
          <ActionCard
            href="/projects"
            title="Continue Existing Project"
            description="Pick up where you left off on your build"
            icon="folder-open"
            accent="#06b6d4"
            wide={desktop}
          />
          <ActionCard
            href="/companion/forgetting"
            title="What Am I Forgetting?"
            description="Internet conduits, EV charging, waterproofing…"
            icon="bulb"
            accent="#f59e0b"
            wide={desktop}
          />
          <ActionCard
            href="/inspiration"
            title="Dream Gallery"
            description="Pinterest-style inspiration for every room and style"
            icon="images"
            accent="#ec4899"
            wide={desktop}
          />
          <ActionCard
            href="/projects/new"
            title="Estimate Construction Cost"
            description="Choose specific services for a focused estimate"
            icon="calculator"
            accent="#f97316"
            wide={desktop}
          />
          <ActionCard
            href="/vendors"
            title="Find Professionals"
            description="Smart vendor recommendations by stage and budget"
            icon="people"
            accent="#10b981"
            wide={desktop}
          />
          <ActionCard
            href="/categories"
            title="Knowledge Center"
            description="Materials, permissions, and common mistakes"
            icon="sparkles"
            accent="#a855f7"
            wide={desktop}
          />
        </View>

        <FadeUp delay={200}>
          <View style={styles.footerNote}>
            <Text style={styles.footerText}>
              Every feature answers one question:{' '}
              <Link href="/companion" style={styles.footerLink}>
                How can we help you avoid expensive mistakes?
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
    fontSize: 28,
    letterSpacing: -0.6,
    lineHeight: 34,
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
    backgroundColor: 'rgba(245,158,11,0.08)',
    borderColor: 'rgba(245,158,11,0.2)',
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  reminderWide: { maxWidth: 720 },
  reminderIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(245,158,11,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderTitle: {
    color: colors.foreground,
    fontFamily: fonts.sansBold,
    fontSize: 14,
  },
  reminderBody: { color: colors.muted, fontFamily: fonts.sans, fontSize: 12, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridDesktop: { gap: 16 },
  footerNote: {
    marginTop: spacing.xl,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(20,20,22,0.8)',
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
