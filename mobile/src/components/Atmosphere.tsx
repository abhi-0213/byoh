import { colors } from '@/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, ViewStyle } from 'react-native';

/**
 * Quiet atmospheric field. A warm terracotta wash from the top and a
 * faint ink-teal glow low in the opposite corner — two tones instead of
 * one flat glow, so screens don't all read as the same lava-lamp gradient.
 */
export function Atmosphere({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.root, style]}>
      <LinearGradient
        colors={['rgba(217,120,71,0.10)', 'transparent']}
        locations={[0, 1]}
        style={styles.wash}
      />
      <LinearGradient
        colors={['transparent', 'rgba(91,156,144,0.07)']}
        locations={[0, 1]}
        style={styles.washBottom}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  wash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
  },
  washBottom: {
    position: 'absolute',
    bottom: 0,
    left: '30%',
    right: 0,
    height: 360,
  },
});
