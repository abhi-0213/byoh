import { BrandMark } from '@/components/BrandMark';
import { colors, fonts, radii, spacing } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HERO =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80';

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reveal = useSharedValue(0);

  useEffect(() => {
    reveal.value = withDelay(200, withSpring(1, { damping: 18, stiffness: 90 }));
  }, [reveal]);

  const heroStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1.08 - reveal.value * 0.08 }],
  }));

  const enter = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await AsyncStorage.setItem('byoh.onboarded.v1', '1');
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.heroWrap, { height: height * 0.72 }, heroStyle]}>
        <Image source={{ uri: HERO }} style={styles.hero} contentFit="cover" transition={600} />
        <LinearGradient
          colors={['rgba(12,18,16,0.18)', 'rgba(12,18,16,0.05)', 'rgba(12,18,16,0.88)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.top, { paddingTop: insets.top + 16 }]}>
          <BrandMark light size="md" animated />
        </View>
      </Animated.View>

      <View style={[styles.panel, { paddingBottom: insets.bottom + 24 }]}>
        <Animated.Text entering={FadeInDown.delay(250).duration(650)} style={styles.headline}>
          Homes that feel like a quiet fortune.
        </Animated.Text>
        <Animated.Text entering={FadeIn.delay(450).duration(700)} style={styles.body}>
          BYOH curates architecturally exceptional stays — places with presence, not padding.
        </Animated.Text>

        <Animated.View entering={FadeInUp.delay(600).springify()} style={styles.ctaRow}>
          <Pressable onPress={enter} style={styles.cta}>
            <Text style={styles.ctaText}>Begin exploring</Text>
          </Pressable>
          <Pressable
            onPress={enter}
            style={styles.ghost}
            accessibilityRole="button"
          >
            <Text style={styles.ghostText}>Skip intro</Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  heroWrap: {
    width: '100%',
    overflow: 'hidden',
  },
  hero: {
    ...StyleSheet.absoluteFill,
  },
  top: {
    paddingHorizontal: spacing.lg,
  },
  panel: {
    flex: 1,
    marginTop: -28,
    backgroundColor: colors.mist,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.md,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 44,
    color: colors.ink,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.muted,
    maxWidth: 360,
  },
  ctaRow: {
    marginTop: spacing.md,
    gap: 12,
  },
  cta: {
    backgroundColor: colors.pine,
    borderRadius: radii.lg,
    paddingVertical: 18,
    alignItems: 'center',
  },
  ctaText: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: colors.white,
  },
  ghost: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  ghostText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.muted,
  },
});
