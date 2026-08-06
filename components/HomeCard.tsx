import { colors, fonts, radii, shadows, spacing } from '@/constants/theme';
import type { Home } from '@/constants/homes';
import { useSaved } from '@/context/SavedContext';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

type Props = {
  home: Home;
  index?: number;
  compact?: boolean;
};

export function HomeCard({ home, index = 0, compact = false }: Props) {
  const { isSaved, toggleSaved } = useSaved();
  const saved = isSaved(home.id);
  const wrapStyle = StyleSheet.flatten([
    styles.wrap,
    compact ? styles.compactWrap : null,
    shadows.soft,
  ]);
  const imageWrapStyle = StyleSheet.flatten([
    styles.imageWrap,
    compact ? styles.compactImage : null,
  ]);

  return (
    <Animated.View
      entering={FadeInUp.delay(80 * index).duration(550).springify()}
      style={wrapStyle}
    >
      <View style={imageWrapStyle}>
        <Link href={`/home/${home.id}`} asChild>
          <Pressable style={styles.imagePress}>
            <Image source={{ uri: home.image }} style={styles.image} contentFit="cover" transition={400} />
          </Pressable>
        </Link>
        <View style={styles.tag}>
          <Text style={styles.tagText}>{home.tag}</Text>
        </View>
        <Pressable
          hitSlop={12}
          style={styles.heart}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            toggleSaved(home.id);
          }}
        >
          <Ionicons
            name={saved ? 'heart' : 'heart-outline'}
            size={20}
            color={saved ? colors.danger : colors.white}
          />
        </Pressable>
      </View>
      <Link href={`/home/${home.id}`} asChild>
        <Pressable style={styles.meta}>
          <View style={styles.row}>
            <Text style={styles.title} numberOfLines={1}>
              {home.title}
            </Text>
            <View style={styles.rating}>
              <Ionicons name="star" size={13} color={colors.gold} />
              <Text style={styles.ratingText}>{home.rating.toFixed(2)}</Text>
            </View>
          </View>
          <Text style={styles.location}>{home.location}</Text>
          <Text style={styles.price}>
            <Text style={styles.priceStrong}>${home.price}</Text>
            <Text style={styles.priceSoft}> / night</Text>
          </Text>
        </Pressable>
      </Link>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  compactWrap: {
    width: 260,
    marginRight: spacing.md,
    marginBottom: 0,
  },
  imageWrap: {
    height: 220,
    position: 'relative',
  },
  compactImage: {
    height: 170,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePress: {
    ...StyleSheet.absoluteFill,
  },
  tag: {
    position: 'absolute',
    left: 14,
    bottom: 14,
    backgroundColor: colors.glassDark,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    pointerEvents: 'none',
  },
  tagText: {
    color: colors.white,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
  },
  heart: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.glassDark,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  meta: {
    padding: spacing.md,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.ink,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontFamily: fonts.bodySemi,
    fontSize: 13,
    color: colors.ink,
  },
  location: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.muted,
  },
  price: {
    marginTop: 2,
  },
  priceStrong: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.pine,
  },
  priceSoft: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedSoft,
  },
});
