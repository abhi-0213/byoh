import { Atmosphere } from '@/components/Atmosphere';
import { BrandMark } from '@/components/BrandMark';
import { SectionHeader } from '@/components/SectionHeader';
import { colors, fonts, radii, spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const rows = [
  { icon: 'card-outline' as const, label: 'Payments', hint: 'Cards & payouts' },
  { icon: 'notifications-outline' as const, label: 'Alerts', hint: 'Stay quietly informed' },
  { icon: 'shield-checkmark-outline' as const, label: 'Trust', hint: 'Verified stays' },
  { icon: 'help-circle-outline' as const, label: 'Support', hint: 'Concierge 24/7' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();

  return (
    <Atmosphere>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandRow}>
          <BrandMark size="sm" />
        </View>
        <SectionHeader title="You" subtitle="Membership with quiet luxury" />

        <Animated.View entering={FadeInDown.duration(600)} style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>Abhishek</Text>
            <Text style={styles.tier}>BYOH Founding Member</Text>
          </View>
        </Animated.View>

        <View style={styles.list}>
          {rows.map((row) => (
            <Pressable key={row.label} style={styles.row}>
              <View style={styles.rowIcon}>
                <Ionicons name={row.icon} size={18} color={colors.pine} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowLabel}>{row.label}</Text>
                <Text style={styles.rowHint}>{row.hint}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.mutedSoft} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  brandRow: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  heroCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.pineDeep,
    borderRadius: radii.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.pineSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.brand,
    fontSize: 22,
    color: colors.white,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.white,
  },
  tier: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.sage,
    marginTop: 2,
  },
  list: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.fog,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.fog,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 15,
    color: colors.ink,
  },
  rowHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
});
