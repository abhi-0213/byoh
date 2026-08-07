import { ActionCard } from '@/components/ActionCard';
import { Atmosphere } from '@/components/Atmosphere';
import { BrandMark } from '@/components/BrandMark';
import { Screen } from '@/components/Screen';
import { useIsDesktop } from '@/layout';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/** Mirrors frontend/app/(dashboard)/home/page.tsx */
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

        <Text style={styles.hello}>What would you like to do today?</Text>
        <Text style={styles.sub}>
          Wenestu — your AI Architect, Civil Engineer, Interior Designer & Project Manager in one.
        </Text>

        <View style={[styles.reminder, desktop && styles.reminderWide]}>
          <Ionicons name="notifications" size={18} color={colors.warning} />
          <View style={{ flex: 1 }}>
            <Text style={styles.reminderTitle}>Waterproof terrace before monsoon</Text>
            <Text style={styles.reminderBody}>Structure stage · Whitefield villa</Text>
          </View>
        </View>

        <View style={[styles.grid, desktop && styles.gridDesktop]}>
          <ActionCard
            href="/companion"
            title="AI Companion Hub"
            description="21 intelligent modules to avoid costly construction mistakes"
            icon="hardware-chip"
            colors={['#4f46e5', '#6d28d9']}
            wide={desktop}
          />
          <ActionCard
            href="/projects/new"
            title="Create New Home"
            description="Start a guided wizard — auto-generates your construction roadmap"
            icon="home"
            colors={['#6366f1', '#7c3aed']}
            wide={desktop}
          />
          <ActionCard
            href="/projects"
            title="Continue Existing Project"
            description="Pick up where you left off on your build"
            icon="folder-open"
            colors={['#3b82f6', '#06b6d4']}
            wide={desktop}
          />
          <ActionCard
            href="/companion/forgetting"
            title="What Am I Forgetting?"
            description="Proactive checklist — internet conduits, EV charging, waterproofing…"
            icon="bulb"
            colors={['#fbbf24', '#eab308']}
            wide={desktop}
          />
          <ActionCard
            href="/inspiration"
            title="Dream Gallery"
            description="Pinterest-style inspiration for every room and style"
            icon="images"
            colors={['#ec4899', '#f43f5e']}
            wide={desktop}
          />
          <ActionCard
            href="/projects/new"
            title="Estimate Construction Cost"
            description="Choose specific services for a focused estimate"
            icon="calculator"
            colors={['#f59e0b', '#ea580c']}
            wide={desktop}
          />
          <ActionCard
            href="/vendors"
            title="Find Professionals"
            description="Smart vendor recommendations by stage and budget"
            icon="people"
            colors={['#059669', '#0d9488']}
            wide={desktop}
          />
          <ActionCard
            href="/categories"
            title="Knowledge Center"
            description="Learn materials, permissions, and avoid common mistakes"
            icon="sparkles"
            colors={['#a855f7', '#d946ef']}
            wide={desktop}
          />
        </View>

        <View style={styles.footerNote}>
          <Text style={styles.footerText}>
            Every feature answers one question:{' '}
            <Link href="/companion" style={styles.footerLink}>
              How can we help you avoid expensive mistakes?
            </Link>
          </Text>
        </View>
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
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.4,
    lineHeight: 34,
  },
  sub: {
    color: colors.muted,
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
    backgroundColor: 'rgba(245,158,11,0.12)',
    borderColor: 'rgba(245,158,11,0.25)',
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  reminderWide: { maxWidth: 720 },
  reminderTitle: { color: colors.foreground, fontWeight: '700', fontSize: 14 },
  reminderBody: { color: colors.muted, fontSize: 12, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridDesktop: { gap: 16 },
  footerNote: {
    marginTop: spacing.xl,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(24,24,27,0.5)',
    padding: spacing.md,
    alignItems: 'center',
  },
  footerText: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 20 },
  footerLink: { color: colors.primary, fontWeight: '600', textDecorationLine: 'underline' },
});
