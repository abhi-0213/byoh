import { useWindowDimensions, Platform } from 'react-native';

/** Desktop web breakpoint — matches BYOH dashboard feel. */
export const DESKTOP_BREAKPOINT = 900;
export const SIDEBAR_WIDTH = 260;

export function useIsDesktop() {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= DESKTOP_BREAKPOINT;
}
