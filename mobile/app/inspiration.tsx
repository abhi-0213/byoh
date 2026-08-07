import { Atmosphere } from '@/components/Atmosphere';
import { INSPIRATION } from '@/mock-data';
import { companionService } from '@/services';
import { colors, radii, spacing } from '@/theme';
import { useRemoteData } from '@/useRemoteData';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Design = { id: string; title: string; room: string; image: string };

export default function InspirationScreen() {
  const insets = useSafeAreaInsets();
  const { data: designs, loading, fromApi } = useRemoteData<Design[]>(
    async () => {
      const res = await companionService.dreamGallery();
      return res.designs.map((d) => ({
        id: d.id,
        title: d.title,
        room: d.room,
        image: d.image_url,
      }));
    },
    INSPIRATION.map((d) => ({
      id: String(d.id),
      title: d.title,
      room: d.room,
      image: d.image,
    })),
  );

  return (
    <Atmosphere>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: spacing.lg,
        }}
      >
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
          <Text style={styles.backText}>Home</Text>
        </Pressable>
        <Text style={styles.title}>Dream Gallery</Text>
        <Text style={styles.sub}>
          Inspiration by room & style · {fromApi ? 'Live API' : 'Demo data'}
        </Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <View style={styles.grid}>
            {designs.map((d) => (
              <View key={d.id} style={styles.card}>
                <Image source={{ uri: d.image }} style={styles.image} contentFit="cover" />
                <Text style={styles.cardTitle}>{d.title}</Text>
                <Text style={styles.cardRoom}>{d.room}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: spacing.md },
  backText: { color: colors.muted, fontWeight: '600' },
  title: { color: colors.foreground, fontSize: 30, fontWeight: '800' },
  sub: { color: colors.muted, marginTop: 6, marginBottom: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  image: { width: '100%', height: 140 },
  cardTitle: {
    color: colors.foreground,
    fontWeight: '700',
    fontSize: 14,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  cardRoom: {
    color: colors.muted,
    fontSize: 12,
    paddingHorizontal: 12,
    paddingBottom: 12,
    marginTop: 2,
  },
});
