import { colors, radii } from '@/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

type Props = { size?: 'sm' | 'md' | 'lg'; showWordmark?: boolean };

export function BrandMark({ size = 'md', showWordmark = true }: Props) {
  const box = size === 'lg' ? 48 : size === 'sm' ? 32 : 40;
  return (
    <View style={styles.row}>
      <LinearGradient colors={['#6366f1', '#7c3aed']} style={[styles.mark, { width: box, height: box, borderRadius: box * 0.28 }]}>
        <Text style={[styles.letter, { fontSize: box * 0.42 }]}>B</Text>
      </LinearGradient>
      {showWordmark ? (
        <View>
          <Text style={styles.word}>BYOH</Text>
          <Text style={styles.tag}>Build Your Own Home</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { alignItems: 'center', justifyContent: 'center' },
  letter: { color: colors.white, fontWeight: '800' },
  word: { color: colors.foreground, fontWeight: '800', fontSize: 18, letterSpacing: -0.3 },
  tag: { color: colors.muted, fontSize: 10, marginTop: 1 },
});
