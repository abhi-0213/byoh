import { colors, fonts, radii, spacing } from '@/constants/theme';
import type { Home } from '@/constants/homes';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

type Props = {
  home: Home;
  index: number;
  scrollX: SharedValue<number>;
};

export function FeaturedHero({ home, index, scrollX }: Props) {
  const { width } = useWindowDimensions();
  const safeWidth = width > 0 ? width : 390;
  const cardWidth = Math.min(safeWidth - 40, 420);

  const animatedStyle = useAnimatedStyle(() => {
    const input = [(index - 1) * cardWidth, index * cardWidth, (index + 1) * cardWidth];
    const scale = interpolate(scrollX.value, input, [0.92, 1, 0.92], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.value, input, [0.55, 1, 0.55], Extrapolation.CLAMP);
    return { transform: [{ scale }], opacity };
  });

  return (
    <Animated.View style={[{ width: cardWidth }, animatedStyle]}>
      <Link href={`/home/${home.id}`} asChild>
        <Pressable style={StyleSheet.flatten([styles.card, { width: cardWidth - 12 }])}>
          <Image source={{ uri: home.image }} style={styles.image} contentFit="cover" transition={500} />
          <LinearGradient
            colors={['transparent', 'rgba(12,18,16,0.15)', 'rgba(12,18,16,0.82)']}
            style={styles.gradient}
          />
          <View style={styles.copy}>
            <Text style={styles.kicker}>{home.region}</Text>
            <Text style={styles.title}>{home.title}</Text>
            <Text style={styles.sub}>
              From ${home.price} · {home.bedrooms} bedrooms
            </Text>
          </View>
        </Pressable>
      </Link>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 420,
    borderRadius: radii.xl,
    overflow: 'hidden',
    marginHorizontal: 6,
  },
  image: {
    ...StyleSheet.absoluteFill,
  },
  gradient: {
    ...StyleSheet.absoluteFill,
  },
  copy: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
  },
  kicker: {
    fontFamily: fonts.bodyMedium,
    color: colors.sage,
    fontSize: 13,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.display,
    color: colors.white,
    fontSize: 40,
    lineHeight: 44,
    marginBottom: 8,
  },
  sub: {
    fontFamily: fonts.body,
    color: 'rgba(255,255,255,0.84)',
    fontSize: 15,
  },
});
