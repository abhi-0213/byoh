import { colors, fonts } from '@/theme';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = { size?: 'sm' | 'md' | 'lg'; showWordmark?: boolean };

/**
 * A drawn roofline over a plinth — a plan-view sketch of "building a home"
 * rather than a letter dropped into a gradient square. Terracotta roof,
 * teal plinth line: the two brand tones doing double duty as the mark.
 */
export function BrandMark({ size = 'md', showWordmark = true }: Props) {
  const box = size === 'lg' ? 48 : size === 'sm' ? 32 : 40;
  return (
    <View style={styles.row}>
      <View style={[styles.mark, { width: box, height: box, borderRadius: box * 0.3 }]}>
        <Svg width={box * 0.6} height={box * 0.56} viewBox="0 0 24 22" fill="none">
          <Path
            d="M2 12.5 12 2.5l10 10"
            stroke={colors.primary}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M5 11v8.5h14V11"
            stroke={colors.foreground}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path d="M9.5 19.5v-6h5v6" stroke={colors.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>
      {showWordmark ? (
        <View>
          <Text style={styles.word}>BYOH</Text>
          {size !== 'sm' ? <Text style={styles.tag}>Build Your Own Home</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  word: {
    color: colors.foreground,
    fontFamily: fonts.brand,
    fontSize: 20,
    letterSpacing: -0.4,
  },
  tag: {
    color: colors.muted,
    fontFamily: fonts.sans,
    fontSize: 10,
    marginTop: 1,
  },
});
