import { Platform } from 'react-native';

export const colors = {
  ink: '#0C1210',
  inkSoft: '#1A2420',
  mist: '#F2F5F3',
  fog: '#E5EBE7',
  pine: '#1B4D3E',
  pineDeep: '#12382E',
  pineSoft: '#2F6B56',
  sage: '#9BB5A6',
  sand: '#C9C2B3',
  gold: '#B08948',
  white: '#FFFFFF',
  muted: '#5C6B63',
  mutedSoft: '#8A978F',
  danger: '#B5453A',
  overlay: 'rgba(12, 18, 16, 0.42)',
  glass: 'rgba(255, 255, 255, 0.72)',
  glassDark: 'rgba(12, 18, 16, 0.55)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  hero: 64,
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const fonts = {
  display: 'InstrumentSerif_400Regular',
  displayItalic: 'InstrumentSerif_400Regular_Italic',
  brand: 'Syne_700Bold',
  brandSemi: 'Syne_600SemiBold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodySemi: 'DMSans_600SemiBold',
  bodyBold: 'DMSans_700Bold',
} as const;

export const shadows = {
  soft: Platform.select({
    web: {
      boxShadow: '0px 8px 24px rgba(12, 18, 16, 0.08)',
    },
    default: {
      shadowColor: '#0C1210',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 24,
      elevation: 4,
    },
  }),
  lift: Platform.select({
    web: {
      boxShadow: '0px 16px 32px rgba(12, 18, 16, 0.12)',
    },
    default: {
      shadowColor: '#0C1210',
      shadowOffset: { width: 0, height: 16 },
      shadowOpacity: 0.12,
      shadowRadius: 32,
      elevation: 8,
    },
  }),
} as const;
