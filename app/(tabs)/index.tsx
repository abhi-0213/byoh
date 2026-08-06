import { Atmosphere } from '@/components/Atmosphere';
import { BrandMark } from '@/components/BrandMark';
import { DestinationChips } from '@/components/DestinationChips';
import { FeaturedHero } from '@/components/FeaturedHero';
import { HomeCard } from '@/components/HomeCard';
import { SectionHeader } from '@/components/SectionHeader';
import { homes } from '@/constants/homes';
import { colors, fonts, radii, spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [destination, setDestination] = useState('All');
  const scrollX = useSharedValue(0);
  const safeWidth = width > 0 ? width : 390;
  const cardWidth = Math.min(safeWidth - 40, 420);

  const featured = homes.slice(0, 4);
  const filtered = useMemo(
    () =>
      destination === 'All'
        ? homes
        : homes.filter((home) => home.region === destination),
    [destination],
  );

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  return (
    <Atmosphere>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
      >
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <BrandMark size="md" />
          <Pressable style={styles.searchBtn} onPress={() => router.push('/search')}>
            <Ionicons name="search" size={18} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.intro}>
          <Text style={styles.greeting}>Good evening</Text>
          <Text style={styles.headline}>Find a haven with presence.</Text>
        </View>

        <DestinationChips selected={destination} onSelect={setDestination} />

        <SectionHeader title="Featured" subtitle="Handpicked for atmosphere" />
        <Animated.ScrollView
          horizontal
          pagingEnabled
          decelerationRate="fast"
          snapToInterval={cardWidth}
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {featured.map((home, index) => (
            <FeaturedHero key={home.id} home={home} index={index} scrollX={scrollX} />
          ))}
        </Animated.ScrollView>

        <View style={{ height: spacing.xl }} />
        <SectionHeader
          title="All havens"
          subtitle={`${filtered.length} exceptional homes`}
        />
        <View style={styles.list}>
          {filtered.map((home, index) => (
            <HomeCard key={home.id} home={home} index={index} />
          ))}
        </View>
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  searchBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(12,18,16,0.08)',
  },
  intro: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    gap: 8,
  },
  greeting: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.pineSoft,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 40,
    color: colors.ink,
    maxWidth: 320,
  },
  list: {
    paddingHorizontal: spacing.lg,
  },
});
