import { colors, fonts, formatINR, radii, spacing } from '@/theme';
import type { Project } from '@/types';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects/${project.id}`} asChild>
      <Pressable style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.name}>{project.name}</Text>
          <Text style={styles.badge}>{project.construction_stage}</Text>
        </View>
        <Text style={styles.meta}>
          {project.city} · {project.built_up_area} sqft · {project.floors} floors
        </Text>
        {project.budget ? (
          <Text style={styles.budget}>{formatINR(project.budget)} budget</Text>
        ) : null}
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${project.progress}%` }]} />
        </View>
        <Text style={styles.progress}>{project.progress}% complete</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: 6,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' },
  name: { flex: 1, color: colors.foreground, fontSize: 17, fontFamily: fonts.sansBold },
  badge: {
    color: colors.primary,
    backgroundColor: colors.primaryMuted,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    fontSize: 11,
    fontFamily: fonts.sansSemi,
    textTransform: 'capitalize',
  },
  meta: { color: colors.muted, fontSize: 13, fontFamily: fonts.sans },
  budget: { color: colors.accent, fontSize: 13, fontFamily: fonts.sansSemi },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.mutedBg,
    overflow: 'hidden',
    marginTop: 8,
  },
  fill: { height: '100%', backgroundColor: colors.primaryStrong, borderRadius: 3 },
  progress: { color: colors.muted, fontSize: 12, marginTop: 4, fontFamily: fonts.sansMedium },
});
