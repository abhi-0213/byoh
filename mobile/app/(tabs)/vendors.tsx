import { Atmosphere } from '@/components/Atmosphere';
import { VendorCard } from '@/components/VendorCard';
import { MOCK_VENDORS } from '@/mock-data';
import { colors, spacing } from '@/theme';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function VendorsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <Atmosphere>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 110, paddingHorizontal: spacing.lg }}>
        <Text style={styles.title}>Nearby Vendors</Text>
        <Text style={styles.sub}>Verified professionals ranked by smart score, ratings & distance.</Text>
        <View style={styles.filters}>
          {['All', 'Kitchen', 'Electrical', 'Flooring'].map((f, i) => (
            <View key={f} style={[styles.chip, i === 0 && styles.chipActive]}>
              <Text style={[styles.chipText, i === 0 && styles.chipTextActive]}>{f}</Text>
            </View>
          ))}
        </View>
        {MOCK_VENDORS.map((v) => (
          <VendorCard key={v.id} vendor={v} />
        ))}
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.foreground, fontSize: 30, fontWeight: '800' },
  sub: { color: colors.muted, fontSize: 14, marginTop: 6, marginBottom: spacing.md },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.cardSolid,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primaryStrong, borderColor: colors.primaryStrong },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: colors.white },
});
