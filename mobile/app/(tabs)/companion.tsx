import { Atmosphere } from '@/components/Atmosphere';
import { COMPANION_MODULES } from '@/mock-data';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const insets = useSafeAreaInsets();

  return (
    <Atmosphere>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 110, paddingHorizontal: spacing.lg }}>
        <Text style={styles.kicker}>Wenestu</Text>
        <Text style={styles.title}>AI Companion Hub</Text>
        <Text style={styles.sub}>21 intelligent modules to avoid costly construction mistakes.</Text>

        <View style={styles.grid}>
          {COMPANION_MODULES.map((mod) => (
            <Pressable
              key={mod.id}
              style={styles.cardWrap}
              onPress={() => {
                if (mod.id === 'forgetting') router.push('/companion/forgetting');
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
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  kicker: { color: colors.primary, fontWeight: '700', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
  title: { color: colors.foreground, fontSize: 30, fontWeight: '800', marginTop: 6 },
  sub: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 6, marginBottom: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cardWrap: { width: '47%', flexGrow: 1 },
  card: { borderRadius: radii.lg, padding: spacing.md, minHeight: 140, gap: 6 },
  cardTitle: { color: colors.white, fontWeight: '700', fontSize: 14, marginTop: 4 },
  cardDesc: { color: 'rgba(255,255,255,0.8)', fontSize: 11, lineHeight: 15 },
  scope: { marginTop: 'auto', color: 'rgba(255,255,255,0.65)', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.6 },
});
