import { Atmosphere } from '@/components/Atmosphere';
import { BrandMark } from '@/components/BrandMark';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const rows = [
  { icon: 'person-outline' as const, label: 'Account', hint: 'Name, phone, city' },
  { icon: 'notifications-outline' as const, label: 'Reminders', hint: 'Wenestu alerts' },
  { icon: 'heart-outline' as const, label: 'Saved designs', hint: 'Wishlist & comparisons' },
  { icon: 'help-circle-outline' as const, label: 'Support', hint: 'Concierge help' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();

  return (
    <Atmosphere>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 110, paddingHorizontal: spacing.lg }}>
        <BrandMark size="sm" />
        <View style={styles.hero}>
          <View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View>
          <View>
            <Text style={styles.name}>Abhishek</Text>
            <Text style={styles.role}>Homeowner · Bangalore</Text>
          </View>
        </View>
        <View style={styles.list}>
          {rows.map((row) => (
            <View key={row.label} style={styles.row}>
              <View style={styles.icon}><Ionicons name={row.icon} size={18} color={colors.primary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.hint}>{row.hint}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </View>
          ))}
        </View>
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    backgroundColor: colors.cardSolid,
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.primaryStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontWeight: '800', fontSize: 22 },
  name: { color: colors.foreground, fontSize: 22, fontWeight: '800' },
  role: { color: colors.muted, marginTop: 2 },
  list: {
    backgroundColor: colors.cardSolid,
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { color: colors.foreground, fontWeight: '700', fontSize: 15 },
  hint: { color: colors.muted, fontSize: 12, marginTop: 2 },
});
