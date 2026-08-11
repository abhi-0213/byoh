import { Atmosphere } from '@/components/Atmosphere';
import { ProjectCard } from '@/components/ProjectCard';
import { Screen } from '@/components/Screen';
import { useAuth } from '@/auth';
import { useIsDesktop } from '@/layout';
import { MOCK_PROJECTS } from '@/mock-data';
import { projectService } from '@/services';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Project } from '@/types';
import { useRemoteData } from '@/useRemoteData';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

export default function ProjectsScreen() {
  const desktop = useIsDesktop();
  const { token } = useAuth();
  const { data: projects, loading, fromApi, error } = useRemoteData<Project[]>(
    async () => {
      const res = await projectService.list(token);
      return res.items.map((p) => ({
        ...p,
        construction_stage: p.construction_stage ?? 'planning',
        progress: p.progress ?? 0,
      }));
    },
    MOCK_PROJECTS,
    [token],
  );

  const totalBudget = projects.reduce((sum, p) => sum + (p.budget ?? 0), 0);
  const avg =
    projects.length > 0
      ? Math.round(projects.reduce((s, p) => s + p.progress, 0) / projects.length)
      : 0;

  return (
    <Atmosphere>
      <Screen>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Projects</Text>
            <Text style={styles.sub}>
              {projects.length} builds · {fromApi ? 'Live API' : 'Demo data'}
            </Text>
          </View>
          <Pressable style={styles.newBtn} onPress={() => router.push('/projects/new')}>
            <Ionicons name="add" size={20} color={colors.white} />
            <Text style={styles.newText}>New</Text>
          </Pressable>
        </View>

        {error && !fromApi ? <Text style={styles.banner}>{error}</Text> : null}

        <View style={[styles.metrics, desktop && styles.metricsDesktop]}>
          <View style={[styles.metric, desktop && styles.metricDesktop]}>
            <Text style={styles.metricLabel}>Portfolio budget</Text>
            <Text style={styles.metricValue}>₹{(totalBudget / 100000).toFixed(1)}L</Text>
          </View>
          <View style={[styles.metric, desktop && styles.metricDesktop]}>
            <Text style={styles.metricLabel}>Avg progress</Text>
            <Text style={styles.metricValue}>{avg}%</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
        ) : (
          <View style={desktop ? styles.listDesktop : undefined}>
            {projects.map((p) => (
              <View key={p.id} style={desktop ? styles.cardDesktop : undefined}>
                <ProjectCard project={p} />
              </View>
            ))}
          </View>
        )}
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
  title: { color: colors.foreground, fontSize: 30, fontFamily: fonts.sansExtra, letterSpacing: -0.5 },
  sub: { color: colors.muted, fontSize: 13, marginTop: 2, fontFamily: fonts.sans },
  banner: {
    color: colors.warning,
    backgroundColor: 'rgba(245,158,11,0.12)',
    padding: 12,
    borderRadius: radii.md,
    marginBottom: spacing.md,
    fontSize: 12,
  },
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
  metricsDesktop: { maxWidth: 640 },
  metric: {
    flex: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
  },
  metricDesktop: { minWidth: 200, flexGrow: 0 },
  metricLabel: { color: colors.muted, fontSize: 12 },
  metricValue: { color: colors.foreground, fontSize: 22, fontWeight: '800', marginTop: 4 },
  listDesktop: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  cardDesktop: { width: '48%', minWidth: 320, flexGrow: 1, maxWidth: 520 },
});
