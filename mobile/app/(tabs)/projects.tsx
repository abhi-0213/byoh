import { Atmosphere } from '@/components/Atmosphere';
import { ProjectCard } from '@/components/ProjectCard';
import { useAuth } from '@/auth';
import { MOCK_PROJECTS } from '@/mock-data';
import { projectService } from '@/services';
import { colors, radii, spacing } from '@/theme';
import type { Project } from '@/types';
import { useRemoteData } from '@/useRemoteData';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProjectsScreen() {
  const insets = useSafeAreaInsets();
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
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 110,
          paddingHorizontal: spacing.lg,
        }}
      >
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

        <View style={styles.metrics}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Portfolio budget</Text>
            <Text style={styles.metricValue}>₹{(totalBudget / 100000).toFixed(1)}L</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Avg progress</Text>
            <Text style={styles.metricValue}>{avg}%</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
        ) : (
          projects.map((p) => <ProjectCard key={p.id} project={p} />)
        )}
      </ScrollView>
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
  title: { color: colors.foreground, fontSize: 30, fontWeight: '800' },
  sub: { color: colors.muted, fontSize: 13, marginTop: 2 },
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
