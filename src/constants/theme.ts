/**
 * Tema de "Dulce Recetario": paleta cálida, tipo obrador artesanal.
 */

import '@/global.css';

import { Platform } from 'react-native';
import type { ViewStyle } from 'react-native';

export const Colors = {
  background: '#FFF8F0',
  backgroundAlt: '#FFF1E4',
  surface: '#FFFFFF',
  surfaceMuted: '#F9EFE6',
  surfaceWarm: '#FCEBD6',
  primary: '#D6456B',
  primaryDark: '#B23356',
  primarySoft: '#FCE3EA',
  accent: '#E8963A',
  accentDark: '#B96E1B',
  accentSoft: '#FCEBD6',
  text: '#3B2A20',
  textSecondary: '#7A6558',
  textMuted: '#9B877A',
  border: '#F0E2D5',
  white: '#FFFFFF',
  overlay: 'rgba(59, 42, 32, 0.32)',
  overlayLight: 'rgba(255, 255, 255, 0.85)',
  success: '#2F8F6B',
  successSoft: '#E1F3EA',
  danger: '#C8433A',
} as const;

export type AppColor = keyof typeof Colors;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const Shadows = {
  card:
    Platform.select<ViewStyle>({
      web: { boxShadow: '0 8px 24px rgba(91, 58, 38, 0.08)' },
      default: {
        shadowColor: '#5B3A26',
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
      },
    }) ?? {},
  floating:
    Platform.select<ViewStyle>({
      web: { boxShadow: '0 10px 30px rgba(91, 58, 38, 0.14)' },
      default: {
        shadowColor: '#5B3A26',
        shadowOpacity: 0.16,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
        elevation: 8,
      },
    }) ?? {},
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 1100;
