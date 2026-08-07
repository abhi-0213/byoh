import { colors } from '@/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, ViewStyle } from 'react-native';

export function Atmosphere({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.root, style]}>
      <LinearGradient
        colors={['rgba(99,102,241,0.18)', 'transparent']}
        style={styles.glowTop}
      />
      <LinearGradient
        colors={['transparent', 'rgba(139,92,246,0.10)']}
        style={styles.glowSide}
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
  glowTop: {
    position: 'absolute',
    top: -40,
    left: 40,
    right: 40,
    height: 220,
    borderRadius: 999,
  },
  glowSide: {
    position: 'absolute',
    top: 120,
    right: -60,
    width: 200,
    height: 280,
    borderRadius: 999,
  },
});
