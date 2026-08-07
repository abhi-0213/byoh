import { ActionCard } from '@/components/ActionCard';
import { Atmosphere } from '@/components/Atmosphere';
import { BrandMark } from '@/components/BrandMark';
import { Screen } from '@/components/Screen';
import { useIsDesktop } from '@/layout';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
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
        ) : (
          <View style={styles.desktopTop}>
            <View>
              <Text style={styles.kicker}>Home hub</Text>
              <Text style={styles.hello}>What would you like to do today?</Text>
            </View>
            <Pressable style={styles.desktopBtn} onPress={() => router.push('/projects/new')}>
              <Ionicons name="add" size={18} color={colors.white} />
              <Text style={styles.desktopBtnText}>New project</Text>
            </Pressable>
          </View>
        )}

        {!desktop ? (
          <>
            <Text style={styles.hello}>What would you like to do today?</Text>
            <Text style={styles.sub}>
              Wenestu — your AI Architect, Civil Engineer, Interior Designer & Project Manager.
            </Text>
          </>
        ) : (
          <Text style={styles.sub}>
            Wenestu — your AI Architect, Civil Engineer, Interior Designer & Project Manager.
          </Text>
        )}

        <View style={[styles.reminder, desktop && styles.reminderWide]}>
          <Ionicons name="notifications" size={18} color={colors.warning} />
          <View style={{ flex: 1 }}>
            <Text style={styles.reminderTitle}>Waterproof terrace before monsoon</Text>
            <Text style={styles.reminderBody}>Structure stage · Whitefield villa</Text>
          </View>
        </View>

        <View style={[styles.grid, desktop && styles.gridDesktop]}>
          <ActionCard
            href="/(tabs)/companion"
            title="AI Companion Hub"
            description="21 modules to avoid costly mistakes"
            icon="sparkles"
            colors={['#4f46e5', '#7c3aed']}
            wide={desktop}
          />
          <ActionCard
            href="/projects/new"
            title="Create New Home"
            description="Guided wizard + roadmap"
            icon="home"
            colors={['#6366f1', '#8b5cf6']}
            wide={desktop}
          />
          <ActionCard
            href="/(tabs)/projects"
            title="Continue Project"
            description="Pick up your build"
            icon="folder-open"
            colors={['#3b82f6', '#06b6d4']}
            wide={desktop}
          />
          <ActionCard
            href="/companion/forgetting"
            title="What Am I Forgetting?"
            description="EV charging, conduits…"
            icon="bulb"
            colors={['#fbbf24', '#f59e0b']}
            wide={desktop}
          />
          <ActionCard
            href="/(tabs)/vendors"
            title="Nearby Vendors"
            description="Verified pros near you"
            icon="people"
            colors={['#059669', '#0d9488']}
            wide={desktop}
          />
          <ActionCard
            href="/inspiration"
            title="Dream Gallery"
            description="Inspiration by room & style"
            icon="images"
            colors={['#ec4899', '#f43f5e']}
            wide={desktop}
          />
          <ActionCard
            href="/categories"
            title="Categories"
            description="Flooring to solar"
            icon="layers"
            colors={['#8b5cf6', '#6366f1']}
            wide={desktop}
          />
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
  desktopTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing.md,
    gap: 16,
  },
  desktopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryStrong,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radii.md,
  },
  desktopBtnText: { color: colors.white, fontWeight: '700' },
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
  kicker: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 6,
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
});
