export const colors = {
  background: '#09090b',
  foreground: '#fafafa',
  card: 'rgba(255,255,255,0.04)',
  cardSolid: '#18181b',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.12)',
  primary: '#818cf8',
  primaryStrong: '#6366f1',
  primaryHover: '#a5b4fc',
  primaryMuted: 'rgba(129,140,248,0.15)',
  accent: '#a78bfa',
  accentStrong: '#8b5cf6',
  muted: '#a1a1aa',
  mutedBg: '#18181b',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  white: '#ffffff',
  black: '#000000',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  pill: 999,
} as const;

export function formatINR(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
