import { Atmosphere } from '@/components/Atmosphere';
import { MOCK_VENDORS } from '@/mock-data';
import { colors, formatINR, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function VendorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const vendor = MOCK_VENDORS.find((v) => v.id === Number(id)) ?? MOCK_VENDORS[0];

  return (
    <Atmosphere>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, paddingHorizontal: spacing.lg }}>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
          <Text style={styles.backText}>Vendors</Text>
        </Pressable>

        <View style={styles.hero}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{vendor.business_name[0]}</Text></View>
          <Text style={styles.name}>{vendor.business_name}</Text>
          <Text style={styles.owner}>{vendor.owner_name} · {vendor.city}</Text>
          <View style={styles.rating}>
            <Ionicons name="star" size={16} color={colors.warning} />
            <Text style={styles.ratingText}>{vendor.rating.toFixed(1)} · {vendor.review_count} reviews</Text>
          </View>
        </View>

        <Text style={styles.bio}>{vendor.bio}</Text>
        <Text style={styles.price}>
          {formatINR(vendor.price_range_min)} – {formatINR(vendor.price_range_max)}
        </Text>

        <View style={styles.chips}>
          {vendor.categories.map((c) => (
            <View key={c} style={styles.chip}><Text style={styles.chipText}>{c}</Text></View>
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.primary} onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}>
            <Text style={styles.primaryText}>Request booking</Text>
          </Pressable>
          <Pressable style={styles.secondary}>
            <Ionicons name="call-outline" size={18} color={colors.foreground} />
            <Text style={styles.secondaryText}>Call</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: spacing.md },
  backText: { color: colors.muted, fontWeight: '600' },
  hero: { alignItems: 'center', marginBottom: spacing.lg },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { color: colors.primary, fontSize: 28, fontWeight: '800' },
  name: { color: colors.foreground, fontSize: 26, fontWeight: '800', textAlign: 'center' },
  owner: { color: colors.muted, marginTop: 4 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  ratingText: { color: colors.foreground, fontWeight: '600' },
  bio: { color: colors.muted, lineHeight: 22, textAlign: 'center', marginBottom: spacing.md },
  price: { color: colors.accent, fontWeight: '700', textAlign: 'center', marginBottom: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: spacing.xl },
  chip: { backgroundColor: colors.cardSolid, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.pill },
  chipText: { color: colors.muted, fontSize: 12 },
  actions: { gap: 10 },
  primary: {
    backgroundColor: colors.primaryStrong,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  secondary: {
    borderRadius: radii.lg,
    paddingVertical: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardSolid,
  },
  secondaryText: { color: colors.foreground, fontWeight: '700' },
});
