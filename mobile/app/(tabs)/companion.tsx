import { Atmosphere } from '@/components/Atmosphere';
import { Screen } from '@/components/Screen';
import { useIsDesktop } from '@/layout';
import { COMPANION_MODULES } from '@/mock-data';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  map: 'map',
  notifications: 'notifications',
  bulb: 'bulb',
  calculator: 'calculator',
  scan: 'scan',
  pulse: 'pulse',
  cash: 'cash',
  compass: 'compass',
  people: 'people',
  school: 'school',
  images: 'images',
  'document-text': 'document-text',
};

export default function CompanionScreen() {
  const desktop = useIsDesktop();

  return (
    <Atmosphere>
      <Screen>
        <Text style={styles.kicker}>Wenestu</Text>
        <Text style={styles.title}>AI Companion Hub</Text>
        <Text style={styles.sub}>
          Intelligent modules to avoid costly construction mistakes — same platform on every device.
        </Text>

        <View style={[styles.grid, desktop && styles.gridDesktop]}>
          {COMPANION_MODULES.map((mod) => (
            <Pressable
              key={mod.id}
              style={[styles.cardWrap, desktop && styles.cardWrapDesktop]}
              onPress={() => {
                if (mod.id === 'forgetting') router.push('/companion/forgetting');
                else if (mod.id === 'dream') router.push('/inspiration');
                else if (mod.scope === 'global') router.push('/(tabs)/projects');
                else router.push('/projects/1');
              }}
            >
              <LinearGradient colors={mod.colors} style={styles.card}>
                <Ionicons name={iconMap[mod.icon] ?? 'sparkles'} size={20} color={colors.white} />
                <Text style={styles.cardTitle}>{mod.title}</Text>
                <Text style={styles.cardDesc}>{mod.description}</Text>
                <Text style={styles.scope}>{mod.scope}</Text>
              </LinearGradient>
            </Pressable>
          ))}
        </View>
      </Screen>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  kicker: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: { color: colors.foreground, fontSize: 30, fontWeight: '800', marginTop: 6 },
  sub: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: spacing.lg,
    maxWidth: 560,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridDesktop: { gap: 16 },
  cardWrap: { width: '47%', flexGrow: 1 },
  cardWrapDesktop: { width: '23%', minWidth: 200, flexGrow: 0 },
  card: { borderRadius: radii.lg, padding: spacing.md, minHeight: 140, gap: 6 },
  cardTitle: { color: colors.white, fontWeight: '700', fontSize: 14, marginTop: 4 },
  cardDesc: { color: 'rgba(255,255,255,0.8)', fontSize: 11, lineHeight: 15 },
  scope: {
    marginTop: 'auto',
    color: 'rgba(255,255,255,0.65)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
