import { Atmosphere } from '@/components/Atmosphere';
import { BrandMark } from '@/components/BrandMark';
import { Screen } from '@/components/Screen';
import { useAuth } from '@/auth';
import { useIsDesktop } from '@/layout';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const rows = [
  { icon: 'person-outline' as const, label: 'Account', hint: 'Name, phone, city' },
  { icon: 'notifications-outline' as const, label: 'Reminders', hint: 'Wenestu alerts' },
  { icon: 'heart-outline' as const, label: 'Saved designs', hint: 'Wishlist & comparisons' },
  { icon: 'help-circle-outline' as const, label: 'Support', hint: 'Concierge help' },
];

export default function ProfileScreen() {
  const desktop = useIsDesktop();
  const { signOut } = useAuth();

  return (
    <Atmosphere>
      <Screen>
        {!desktop ? <BrandMark size="sm" /> : null}
        <View style={[styles.hero, desktop && styles.heroDesktop]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </View>
          <View>
            <Text style={styles.name}>Abhishek</Text>
            <Text style={styles.role}>Homeowner · Bangalore</Text>
          </View>
        </View>
        <View style={[styles.list, desktop && styles.listDesktop]}>
          {rows.map((row) => (
            <View key={row.label} style={styles.row}>
              <View style={styles.icon}>
                <Ionicons name={row.icon} size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.hint}>{row.hint}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </View>
          ))}
        </View>

        <Pressable
          style={styles.signOut}
          onPress={() => {
            signOut();
            router.replace('/');
          }}
        >
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </Screen>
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
  heroDesktop: { maxWidth: 560, marginTop: 0 },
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
  listDesktop: { maxWidth: 560 },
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
  signOut: {
    marginTop: spacing.xl,
    alignSelf: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  signOutText: { color: '#f87171', fontWeight: '700', fontSize: 14 },
});
