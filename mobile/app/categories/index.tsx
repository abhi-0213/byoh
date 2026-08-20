import { Atmosphere } from '@/components/Atmosphere';
import { PageHeader } from '@/components/PageHeader';
import { Screen } from '@/components/Screen';
import { useIsDesktop } from '@/layout';
import { MOCK_CATEGORIES } from '@/mock-data';
import { categoryService } from '@/services';
import { colors, formatINR, radii, spacing } from '@/theme';
import type { Category } from '@/types';
import { useRemoteData } from '@/useRemoteData';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function CategoriesScreen() {
  const desktop = useIsDesktop();
  const { data: categories, loading, fromApi } = useRemoteData<Category[]>(
    async () => {
      const res = await categoryService.list();
      return res.items.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        estimated_cost_min: c.estimated_cost_min,
        estimated_cost_max: c.estimated_cost_max,
      }));
    },
    MOCK_CATEGORIES,
  );

  return (
    <Atmosphere>
      <Screen withSidebar={false}>
        <PageHeader title="Categories" backLabel="Home" />
        <Text style={styles.sub}>
          Construction categories · {fromApi ? 'Live API' : 'Demo data'}
        </Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <View style={desktop ? styles.grid : undefined}>
            {categories.map((cat) => (
              <View key={cat.id} style={[styles.card, desktop && styles.cardDesktop]}>
                <Text style={styles.name}>{cat.name}</Text>
                <Text style={styles.desc}>{cat.description}</Text>
                <Text style={styles.cost}>
                  {formatINR(cat.estimated_cost_min)} – {formatINR(cat.estimated_cost_max)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Screen>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  sub: { color: colors.muted, marginBottom: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  card: {
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: 10,
    gap: 4,
  },
  cardDesktop: { width: '23%', minWidth: 200, marginBottom: 0 },
  name: { color: colors.foreground, fontWeight: '700', fontSize: 16 },
  desc: { color: colors.muted, fontSize: 13 },
  cost: { color: colors.primary, fontWeight: '600', fontSize: 13, marginTop: 4 },
});
