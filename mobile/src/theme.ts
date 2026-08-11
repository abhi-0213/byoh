import { Platform, TextStyle } from 'react-native';

/** BYOH dark design tokens — aligned with frontend/app/globals.css */
export const colors = {
  background: '#09090b',
  foreground: '#fafafa',
  card: 'rgba(255,255,255,0.04)',
  cardSolid: '#141416',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.14)',
  primary: '#818cf8',
  primaryStrong: '#6366f1',
  primaryHover: '#a5b4fc',
  primaryMuted: 'rgba(129,140,248,0.14)',
  accent: '#a78bfa',
  accentStrong: '#8b5cf6',
  muted: '#a1a1aa',
  mutedBg: '#18181b',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  white: '#ffffff',
  black: '#000000',
  ink: '#050506',
} as const;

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
