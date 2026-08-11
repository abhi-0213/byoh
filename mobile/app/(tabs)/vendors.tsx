import { Atmosphere } from '@/components/Atmosphere';
import { Screen } from '@/components/Screen';
import { VendorCard } from '@/components/VendorCard';
import { useIsDesktop } from '@/layout';
import { mapVendor } from '@/mappers';
import { MOCK_VENDORS } from '@/mock-data';
import { vendorService } from '@/services';
import { colors, fonts, spacing } from '@/theme';
import type { Vendor } from '@/types';
import { useRemoteData } from '@/useRemoteData';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function VendorsScreen() {
  const desktop = useIsDesktop();
  const { data: vendors, loading, fromApi, error } = useRemoteData<Vendor[]>(
    async () => {
      const res = await vendorService.list();
      return res.items.map((v) => mapVendor(v as unknown as Record<string, unknown>));
    },
    MOCK_VENDORS,
  );

  return (
    <Atmosphere>
      <Screen>
        <Text style={styles.title}>Nearby Vendors</Text>
        <Text style={styles.sub}>
          Verified professionals · {fromApi ? 'Live API' : 'Demo data'}
        </Text>
        {error && !fromApi ? <Text style={styles.banner}>{error}</Text> : null}
        <View style={styles.filters}>
          {['All', 'Kitchen', 'Electrical', 'Flooring'].map((f, i) => (
            <View key={f} style={[styles.chip, i === 0 && styles.chipActive]}>
              <Text style={[styles.chipText, i === 0 && styles.chipTextActive]}>{f}</Text>
            </View>
          ))}
        </View>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <View style={desktop ? styles.listDesktop : undefined}>
            {vendors.map((v) => (
              <View key={v.id} style={desktop ? styles.cardDesktop : undefined}>
                <VendorCard vendor={v} />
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
  sub: { color: colors.muted, fontSize: 14, marginTop: 6, marginBottom: spacing.md, fontFamily: fonts.sans },
  banner: { color: colors.warning, marginBottom: spacing.md, fontSize: 12 },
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
  listDesktop: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  cardDesktop: { width: '48%', minWidth: 320, flexGrow: 1, maxWidth: 520 },
});
