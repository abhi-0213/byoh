import { Atmosphere } from '@/components/Atmosphere';
import { Screen } from '@/components/Screen';
import { useIsDesktop } from '@/layout';
import { INSPIRATION } from '@/mock-data';
import { companionService } from '@/services';
import { colors, fonts, radii, spacing } from '@/theme';
import { useRemoteData } from '@/useRemoteData';
import { Image } from 'expo-image';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

type Design = { id: string; title: string; room: string; image: string };

export default function InspirationTab() {
  const desktop = useIsDesktop();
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
      <Screen>
        <Text style={styles.title}>Inspiration</Text>
        <Text style={styles.sub}>
          Dream gallery by room & style · {fromApi ? 'Live API' : 'Demo data'}
        </Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <View style={[styles.grid, desktop && styles.gridDesktop]}>
            {designs.map((d) => (
              <View key={d.id} style={[styles.card, desktop && styles.cardDesktop]}>
                <Image
                  source={{ uri: d.image }}
                  style={[styles.image, desktop && styles.imageDesktop]}
                  contentFit="cover"
                />
                <Text style={styles.cardTitle}>{d.title}</Text>
                <Text style={styles.cardRoom}>{d.room}</Text>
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
  sub: { color: colors.muted, marginTop: 6, marginBottom: spacing.lg, fontFamily: fonts.sans },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridDesktop: { gap: 20 },
  card: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  cardDesktop: { width: '23%', minWidth: 200, flexGrow: 0 },
  image: { width: '100%', height: 140 },
  imageDesktop: { height: 180 },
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
