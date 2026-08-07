import { ActionCard } from '@/components/ActionCard';
import { Atmosphere } from '@/components/Atmosphere';
import { BrandMark } from '@/components/BrandMark';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <Atmosphere>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 110, paddingHorizontal: spacing.lg }}>
        <View style={styles.header}>
          <BrandMark size="sm" />
          <Pressable style={styles.iconBtn} onPress={() => router.push('/categories')}>
            <Ionicons name="grid-outline" size={18} color={colors.foreground} />
          </Pressable>
        </View>

        <Text style={styles.hello}>What would you like to do today?</Text>
        <Text style={styles.sub}>
          Wenestu — your AI Architect, Civil Engineer, Interior Designer & Project Manager.
        </Text>

        <View style={styles.reminder}>
          <Ionicons name="notifications" size={18} color={colors.warning} />
          <View style={{ flex: 1 }}>
            <Text style={styles.reminderTitle}>Waterproof terrace before monsoon</Text>
            <Text style={styles.reminderBody}>Structure stage · Whitefield villa</Text>
          </View>
        </View>

        <View style={styles.grid}>
          <ActionCard
            href="/(tabs)/companion"
            title="AI Companion Hub"
            description="21 modules to avoid costly mistakes"
            icon="sparkles"
            colors={['#4f46e5', '#7c3aed']}
          />
          <ActionCard
            href="/projects/new"
            title="Create New Home"
            description="Guided wizard + roadmap"
            icon="home"
            colors={['#6366f1', '#8b5cf6']}
          />
          <ActionCard
            href="/(tabs)/projects"
            title="Continue Project"
            description="Pick up your build"
            icon="folder-open"
            colors={['#3b82f6', '#06b6d4']}
          />
          <ActionCard
            href="/companion/forgetting"
            title="What Am I Forgetting?"
            description="EV charging, conduits…"
            icon="bulb"
            colors={['#fbbf24', '#f59e0b']}
          />
          <ActionCard
            href="/(tabs)/vendors"
            title="Nearby Vendors"
            description="Verified pros near you"
            icon="people"
            colors={['#059669', '#0d9488']}
          />
          <ActionCard
            href="/inspiration"
            title="Dream Gallery"
            description="Inspiration by room & style"
            icon="images"
            colors={['#ec4899', '#f43f5e']}
          />
          <ActionCard
            href="/categories"
            title="Categories"
            description="Flooring to solar"
            icon="layers"
            colors={['#8b5cf6', '#6366f1']}
          />
        </View>
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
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
  hello: { color: colors.foreground, fontSize: 28, fontWeight: '800', letterSpacing: -0.4, lineHeight: 34 },
  sub: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: spacing.lg },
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
  reminderTitle: { color: colors.foreground, fontWeight: '700', fontSize: 14 },
  reminderBody: { color: colors.muted, fontSize: 12, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
