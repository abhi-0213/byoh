import { Atmosphere } from '@/components/Atmosphere';
import { Screen } from '@/components/Screen';
import { useIsDesktop } from '@/layout';
import { MOCK_CATEGORIES } from '@/mock-data';
import { categoryService } from '@/services';
import { colors, fonts, formatINR, radii, spacing } from '@/theme';
import type { Category } from '@/types';
import { useRemoteData } from '@/useRemoteData';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function CategoriesTab() {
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
      <Screen>
        <Text style={styles.title}>Categories</Text>
        <Text style={styles.sub}>
          19+ construction categories · {fromApi ? 'Live API' : 'Demo data'}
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
  title: { color: colors.foreground, fontSize: 30, fontFamily: fonts.sansExtra, letterSpacing: -0.5 },
  sub: { color: colors.muted, marginTop: 6, marginBottom: spacing.lg, fontFamily: fonts.sans },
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
  name: { color: colors.foreground, fontFamily: fonts.sansBold, fontSize: 16 },
  desc: { color: colors.muted, fontSize: 13, fontFamily: fonts.sans },
  cost: { color: colors.primary, fontFamily: fonts.sansSemi, fontSize: 13, marginTop: 4 },
});
