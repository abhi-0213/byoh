import { SIDEBAR_WIDTH, useIsDesktop } from '@/layout';
import { spacing } from '@/theme';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  children: React.ReactNode;
  /** Extra bottom space for mobile tab bar */
  scroll?: boolean;
  contentStyle?: ViewStyle;
  /** When true (default), offset desktop sidebar. Stack pages outside tabs should pass false. */
  withSidebar?: boolean;
};

/**
 * Page chrome that offsets the desktop sidebar and uses dashboard-style padding on web.
 */
export function Screen({
  children,
  scroll = true,
  contentStyle,
  withSidebar = true,
}: Props) {
  const insets = useSafeAreaInsets();
  const desktop = useIsDesktop();
  const offset = desktop && withSidebar;

  const pad = {
    paddingTop: desktop ? spacing.xl : insets.top + 12,
    paddingBottom: desktop ? spacing.xxl : insets.bottom + 110,
    paddingHorizontal: desktop ? spacing.xl : spacing.lg,
    paddingLeft: offset ? SIDEBAR_WIDTH + spacing.xl : desktop ? spacing.xl : spacing.lg,
    maxWidth: offset ? SIDEBAR_WIDTH + 1120 : desktop ? 1100 : undefined,
    width: '100%' as const,
    alignSelf: 'center' as const,
  };

  if (!scroll) {
    return <View style={[styles.fill, pad, contentStyle]}>{children}</View>;
  }

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[pad, contentStyle]}
      showsVerticalScrollIndicator={desktop}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
