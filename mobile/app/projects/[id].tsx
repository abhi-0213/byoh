import { Atmosphere } from '@/components/Atmosphere';
import { CONSTRUCTION_JOURNEY, MOCK_PROJECTS } from '@/mock-data';
import { colors, formatINR, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const project = MOCK_PROJECTS.find((p) => p.id === Number(id)) ?? MOCK_PROJECTS[0];

  return (
    <Atmosphere>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, paddingHorizontal: spacing.lg }}>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
          <Text style={styles.backText}>Projects</Text>
        </Pressable>

        <Text style={styles.title}>{project.name}</Text>
        <Text style={styles.meta}>
          {project.city} · {project.built_up_area} sqft · {project.floors} floors · {project.construction_stage}
        </Text>

        <View style={styles.stats}>
          <Stat label="Budget" value={project.budget ? formatINR(project.budget) : '—'} />
          <Stat label="Progress" value={`${project.progress}%`} />
          <Stat label="Scope" value={project.project_scope === 'full_build' ? 'Full build' : 'Partial'} />
        </View>

        <Text style={styles.section}>Construction journey</Text>
        {CONSTRUCTION_JOURNEY.map((step, index) => {
          const done = index < 3;
          const current = index === 3;
          return (
            <View key={step.id} style={styles.step}>
              <View style={[styles.dot, done && styles.dotDone, current && styles.dotCurrent]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepMeta}>{step.duration} · ~{Math.round(step.costPct * 100)}% of budget</Text>
              </View>
            </View>
          );
        })}

        <Pressable style={styles.cta} onPress={() => router.push('/(tabs)/companion')}>
          <Ionicons name="sparkles" size={18} color={colors.white} />
          <Text style={styles.ctaText}>Open Wenestu for this project</Text>
        </Pressable>
      </ScrollView>
    </Atmosphere>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: spacing.md },
  backText: { color: colors.muted, fontWeight: '600' },
  title: { color: colors.foreground, fontSize: 28, fontWeight: '800', letterSpacing: -0.4 },
  meta: { color: colors.muted, marginTop: 6, marginBottom: spacing.lg, textTransform: 'capitalize' },
  stats: { flexDirection: 'row', gap: 8, marginBottom: spacing.xl },
  stat: {
    flex: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 12,
  },
  statLabel: { color: colors.muted, fontSize: 11 },
  statValue: { color: colors.foreground, fontWeight: '700', fontSize: 13, marginTop: 4 },
  section: { color: colors.foreground, fontSize: 20, fontWeight: '800', marginBottom: spacing.md },
  step: { flexDirection: 'row', gap: 12, marginBottom: 14, alignItems: 'flex-start' },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
    backgroundColor: colors.borderStrong,
  },
  dotDone: { backgroundColor: colors.success },
  dotCurrent: { backgroundColor: colors.primary },
  stepTitle: { color: colors.foreground, fontWeight: '700' },
  stepMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  cta: {
    marginTop: spacing.lg,
    backgroundColor: colors.primaryStrong,
    borderRadius: radii.lg,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  ctaText: { color: colors.white, fontWeight: '700' },
});
