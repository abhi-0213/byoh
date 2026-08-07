import { BrandMark } from '@/components/BrandMark';
import { useIsDesktop } from '@/layout';
import { colors, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Top bar for stack screens outside the tab shell (desktop + mobile). */
export function PageHeader({ title, backLabel = 'Back' }: { title?: string; backLabel?: string }) {
  const desktop = useIsDesktop();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: desktop ? 0 : 0, marginBottom: spacing.md }]}>
      <View style={styles.row}>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
          <Text style={styles.backText}>{backLabel}</Text>
        </Pressable>
        {desktop ? <BrandMark size="sm" showWordmark /> : null}
      </View>
      {title ? <Text style={[styles.title, desktop && styles.titleDesktop]}>{title}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backText: { color: colors.muted, fontWeight: '600' },
  title: { color: colors.foreground, fontSize: 28, fontWeight: '800', marginTop: 4 },
  titleDesktop: { fontSize: 34 },
});
