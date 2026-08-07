import { colors, formatINR, radii, spacing } from '@/theme';
import type { Vendor } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export function VendorCard({ vendor }: { vendor: Vendor }) {
  return (
    <Link href={`/vendors/${vendor.id}`} asChild>
      <Pressable style={styles.card}>
        <View style={styles.top}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{vendor.business_name[0]}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{vendor.business_name}</Text>
            <Text style={styles.city}>{vendor.city} · {vendor.years_of_experience} yrs</Text>
          </View>
          {vendor.verification_status === 'verified' ? (
            <View style={styles.verified}>
              <Ionicons name="shield-checkmark" size={14} color={colors.success} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color={colors.warning} />
          <Text style={styles.rating}>{vendor.rating.toFixed(1)} ({vendor.review_count})</Text>
          <Text style={styles.price}>
            {formatINR(vendor.price_range_min)} – {formatINR(vendor.price_range_max)}
          </Text>
        </View>
        <View style={styles.chips}>
          {vendor.categories.slice(0, 3).map((c) => (
            <View key={c} style={styles.chip}><Text style={styles.chipText}>{c}</Text></View>
          ))}
        </View>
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
    gap: 10,
  },
  top: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 18 },
  name: { color: colors.foreground, fontWeight: '700', fontSize: 16 },
  city: { color: colors.muted, fontSize: 12, marginTop: 2 },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifiedText: { color: colors.success, fontSize: 11, fontWeight: '600' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rating: { color: colors.foreground, fontSize: 13, fontWeight: '600' },
  price: { marginLeft: 'auto', color: colors.muted, fontSize: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    backgroundColor: colors.mutedBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  chipText: { color: colors.muted, fontSize: 11 },
});
