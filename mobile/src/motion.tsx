import { ReactNode, useEffect } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

type MotionProps = {
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

/** Soft rise — used for hero copy and section intros */
export function FadeUp({ children, delay = 0, style }: MotionProps) {
  return (
    <Animated.View
      entering={FadeInUp.delay(delay).duration(700).easing(Easing.out(Easing.cubic))}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

export function FadeDown({ children, delay = 0, style }: MotionProps) {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(650).easing(Easing.out(Easing.cubic))}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

/** Subtle scale-in for media planes */
export function RevealMedia({ children, delay = 0, style }: MotionProps) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1.06);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
    scale.value = withDelay(delay, withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) }));
  }, [delay, opacity, scale]);

  const anim = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={[{ overflow: 'hidden' }, style, anim]}>{children}</Animated.View>;
}
