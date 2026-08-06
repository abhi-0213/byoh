import { Atmosphere } from '@/components/Atmosphere';
import { SectionHeader } from '@/components/SectionHeader';
import { colors, fonts, radii, shadows, spacing } from '@/constants/theme';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const trips = [
  {
    id: 't1',
    title: 'Casa di Luce',
    when: 'Sep 12 – 18',
    where: 'Val d’Orcia, Tuscany',
    status: 'Upcoming',
    image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 't2',
    title: 'Miradouro Loft',
    when: 'May 3 – 6',
    where: 'Alfama, Lisbon',
    status: 'Completed',
    image:
      'https://images.unsplash.com/photo-1600047509782-20d39509f26d?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function TripsScreen() {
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
        <SectionHeader title="Trips" subtitle="Your itinerary, refined" />
        <View style={styles.list}>
          {trips.map((trip, index) => (
            <Animated.View
              key={trip.id}
              entering={FadeInUp.delay(index * 90).springify()}
              style={StyleSheet.flatten([styles.card, shadows.soft])}
            >
              <Image source={{ uri: trip.image }} style={styles.image} contentFit="cover" />
              <View style={styles.meta}>
                <Text style={styles.status}>{trip.status}</Text>
                <Text style={styles.title}>{trip.title}</Text>
                <Text style={styles.detail}>{trip.when}</Text>
                <Text style={styles.detail}>{trip.where}</Text>
              </View>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 180,
  },
  meta: {
    padding: spacing.md,
    gap: 4,
  },
  status: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.pineSoft,
    marginBottom: 4,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.ink,
  },
  detail: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.muted,
  },
});
