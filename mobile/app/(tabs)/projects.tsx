import { Atmosphere } from '@/components/Atmosphere';
import { ProjectCard } from '@/components/ProjectCard';
import { MOCK_PROJECTS } from '@/mock-data';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProjectsScreen() {
  const insets = useSafeAreaInsets();
  const totalBudget = MOCK_PROJECTS.reduce((sum, p) => sum + (p.budget ?? 0), 0);

  return (
    <Atmosphere>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 110, paddingHorizontal: spacing.lg }}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Projects</Text>
            <Text style={styles.sub}>{MOCK_PROJECTS.length} active builds</Text>
          </View>
          <Pressable style={styles.newBtn} onPress={() => router.push('/projects/new')}>
            <Ionicons name="add" size={20} color={colors.white} />
            <Text style={styles.newText}>New</Text>
          </Pressable>
        </View>

        <View style={styles.metrics}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Portfolio budget</Text>
            <Text style={styles.metricValue}>₹{(totalBudget / 100000).toFixed(1)}L</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Avg progress</Text>
            <Text style={styles.metricValue}>
              {Math.round(MOCK_PROJECTS.reduce((s, p) => s + p.progress, 0) / MOCK_PROJECTS.length)}%
            </Text>
          </View>
        </View>

        {MOCK_PROJECTS.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  title: { color: colors.foreground, fontSize: 30, fontWeight: '800' },
  sub: { color: colors.muted, fontSize: 13, marginTop: 2 },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryStrong,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
  },
  newText: { color: colors.white, fontWeight: '700' },
  metrics: { flexDirection: 'row', gap: 10, marginBottom: spacing.lg },
  metric: {
    flex: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
  },
  metricLabel: { color: colors.muted, fontSize: 12 },
  metricValue: { color: colors.foreground, fontSize: 22, fontWeight: '800', marginTop: 4 },
});
