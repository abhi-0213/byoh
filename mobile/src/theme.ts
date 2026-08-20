import { Platform, TextStyle } from 'react-native';

/**
 * BYOH "site office" design tokens — warm, material, hand-built.
 *
 * Reference points instead of a generic tech palette: a terracotta roof
 * tile as the primary accent, a surveyor's-ink teal as the secondary,
 * and a warm charcoal (not blue-black) borrowed from raw timber rather
 * than a screen-glow gradient. Aligned with frontend/app/globals.css.
 */
export const colors = {
  background: '#161310',
  foreground: '#F5EFE4',
  card: 'rgba(245,239,228,0.045)',
  cardSolid: '#1E1A15',
  border: 'rgba(245,239,228,0.09)',
  borderStrong: 'rgba(245,239,228,0.16)',
  primary: '#D97847',
  primaryStrong: '#BD5C31',
  primaryHover: '#EA9A6C',
  primaryMuted: 'rgba(217,120,71,0.16)',
  accent: '#5B9C90',
  accentStrong: '#457F75',
  accentMuted: 'rgba(91,156,144,0.16)',
  muted: '#A99D8B',
  mutedBg: '#1C1812',
  success: '#6BAB7C',
  warning: '#D6A445',
  danger: '#D96652',
  white: '#ffffff',
  black: '#000000',
  ink: '#100D0A',
} as const;

/** A curated, muted palette for one-off tags/blobs — never the primary brand hue. */
export const swatches = [
  '#D97847', // terracotta
  '#5B9C90', // ink teal
  '#C9A15A', // brass
  '#8E7BA6', // dusty plum
  '#7FA06B', // moss
  '#C2694F', // brick
  '#5E88A6', // slate blue
  '#B98A3E', // ochre
] as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  huge: 72,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 32,
} as const;

/** Syne = brand / display · Plus Jakarta Sans = UI */
export const fonts = {
  brand: 'Syne_700Bold',
  brandSemi: 'Syne_600SemiBold',
  sans: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemi: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
  sansExtra: 'PlusJakartaSans_800ExtraBold',
} as const;

export const type = {
  brandHero: {
    fontFamily: fonts.brand,
    fontSize: 42,
    letterSpacing: -1.2,
    color: colors.foreground,
  } as TextStyle,
  brandHeroLg: {
    fontFamily: fonts.brand,
    fontSize: 64,
    letterSpacing: -1.8,
    color: colors.foreground,
  } as TextStyle,
  display: {
    fontFamily: fonts.sansExtra,
    fontSize: 34,
    letterSpacing: -0.8,
    lineHeight: 40,
    color: colors.foreground,
  } as TextStyle,
  displayLg: {
    fontFamily: fonts.sansExtra,
    fontSize: 48,
    letterSpacing: -1.2,
    lineHeight: 54,
    color: colors.foreground,
  } as TextStyle,
  title: {
    fontFamily: fonts.sansBold,
    fontSize: 28,
    letterSpacing: -0.5,
    color: colors.foreground,
  } as TextStyle,
  titleSm: {
    fontFamily: fonts.sansBold,
    fontSize: 20,
    letterSpacing: -0.3,
    color: colors.foreground,
  } as TextStyle,
  body: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 23,
    color: colors.muted,
  } as TextStyle,
  bodyLg: {
    fontFamily: fonts.sans,
    fontSize: 17,
    lineHeight: 26,
    color: colors.muted,
  } as TextStyle,
  label: {
    fontFamily: fonts.sansSemi,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.primary,
  } as TextStyle,
  button: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
    color: colors.white,
  } as TextStyle,
  caption: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.muted,
  } as TextStyle,
};

export function formatINR(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const shadowSoft =
  Platform.OS === 'web'
    ? ({ boxShadow: '0 20px 50px rgba(0,0,0,0.35)' } as object)
    : {
        shadowColor: '#000',
        shadowOpacity: 0.35,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 12 },
        elevation: 12,
      };
