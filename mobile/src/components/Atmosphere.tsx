import { colors } from '@/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, ViewStyle } from 'react-native';

/** Quiet atmospheric field — light indigo wash, not neon glow */
export function Atmosphere({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.root, style]}>
      <LinearGradient
        colors={['rgba(99,102,241,0.12)', 'transparent']}
        locations={[0, 1]}
        style={styles.wash}
      />
      <View style={styles.grain} />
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
    height: 320,
  },
  grain: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    opacity: 0.4,
    // subtle vertical vignette via layered feel on web
  },
});
