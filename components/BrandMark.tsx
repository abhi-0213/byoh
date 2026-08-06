import { fonts, colors } from '@/constants/theme';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

type Props = {
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
};

export function BrandMark({ light = false, size = 'md', animated = false }: Props) {
  const color = light ? colors.white : colors.ink;
  const accent = light ? colors.sage : colors.pine;
  const fontSize = size === 'lg' ? 42 : size === 'sm' ? 22 : 28;

  const content = (
    <View style={styles.wrap}>
      <Text style={[styles.word, { color, fontSize, letterSpacing: size === 'lg' ? 4 : 2 }]}>
        BYOH
      </Text>
      <View style={[styles.dot, { backgroundColor: accent }]} />
    </View>
  );

  if (animated) {
    return (
      <Animated.View entering={FadeInDown.duration(700).springify()}>
        {content}
      </Animated.View>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  word: {
    fontFamily: fonts.brand,
    fontWeight: '700',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    marginTop: 6,
  },
});
