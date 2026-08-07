import { Atmosphere } from '@/components/Atmosphere';
import { MOCK_CATEGORIES } from '@/mock-data';
import { categoryService } from '@/services';
import { colors, formatINR, radii, spacing } from '@/theme';
import type { Category } from '@/types';
import { useRemoteData } from '@/useRemoteData';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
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
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: spacing.lg,
        }}
      >
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
          <Text style={styles.backText}>Home</Text>
        </Pressable>
        <Text style={styles.title}>Categories</Text>
        <Text style={styles.sub}>
          Construction categories · {fromApi ? 'Live API' : 'Demo data'}
        </Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          categories.map((cat) => (
            <View key={cat.id} style={styles.card}>
              <Text style={styles.name}>{cat.name}</Text>
              <Text style={styles.desc}>{cat.description}</Text>
              <Text style={styles.cost}>
                {formatINR(cat.estimated_cost_min)} – {formatINR(cat.estimated_cost_max)}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: spacing.md },
  backText: { color: colors.muted, fontWeight: '600' },
  title: { color: colors.foreground, fontSize: 30, fontWeight: '800' },
  sub: { color: colors.muted, marginTop: 6, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: 10,
    gap: 4,
  },
  name: { color: colors.foreground, fontWeight: '700', fontSize: 16 },
  desc: { color: colors.muted, fontSize: 13 },
  cost: { color: colors.primary, fontWeight: '600', fontSize: 13, marginTop: 4 },
});
