import {StyleSheet} from 'react-native';

export const colors = {
  calmBlue: '#1565C0',
  calmBlueLight: '#1E88E5',
  calmBlueDark: '#0D47A1',
  teal: '#00897B',
  tealLight: '#26A69A',
  tealDark: '#00695C',
  surfaceDark: '#0A1628',
  surfaceLight: '#132039',
  surfaceMid: '#1A2D4A',
  textPrimary: '#FFFFFF',
  textSecondary: '#90A4AE',
  textMuted: '#607D8B',
  successGreen: '#66BB6A',
  warningAmber: '#FFA726',
  errorRed: '#EF5350',
  glassBorder: 'rgba(255, 255, 255, 0.15)',
  glassBackground: 'rgba(19, 32, 57, 0.7)',
  transparent: 'transparent',
  cardCompleted: 'rgba(102, 187, 106, 0.15)',
  cardActive: 'rgba(21, 101, 192, 0.2)',
  cardSkipped: 'rgba(96, 125, 139, 0.15)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const typography = {
  h1: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: colors.textPrimary,
  },
  h2: {
    fontSize: 22,
    fontWeight: '600' as const,
    color: colors.textPrimary,
  },
  h3: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    color: colors.textPrimary,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
    color: colors.textSecondary,
  },
  caption: {
    fontSize: 13,
    fontWeight: '400' as const,
    color: colors.textSecondary,
  },
  button: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.textPrimary,
  },
  buttonSmall: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.textPrimary,
  },
} as const;

export const glassStyle = StyleSheet.create({
  card: {
    backgroundColor: colors.glassBackground,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
});
