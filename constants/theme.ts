/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const RedesignColors = {
  bgBase: '#16181F',
  bgSurface: '#1E2130',
  bgElevated: '#262B3D',
  bgOverlay: '#2E3450',
  accent: '#FF8C42',
  accentSoft: 'rgba(255, 140, 66, 0.18)',
  accentGlow: 'rgba(255, 140, 66, 0.35)',
  teal: '#3ECFB2',
  tealSoft: 'rgba(62, 207, 178, 0.16)',
  lavender: '#8B7FE8',
  lavenderSoft: 'rgba(139, 127, 232, 0.16)',
  textPrimary: '#F0F2FF',
  textSecondary: '#8E94B0',
  textMuted: '#555D7A',
  xpBar: ['#FF8C42', '#FFD166'],
};

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: RedesignColors.textPrimary,
    background: RedesignColors.bgBase,
    tint: RedesignColors.accent,
    icon: RedesignColors.textSecondary,
    tabIconDefault: RedesignColors.textSecondary,
    tabIconSelected: RedesignColors.accent,
    surface: RedesignColors.bgSurface,
    elevated: RedesignColors.bgElevated,
    overlay: RedesignColors.bgOverlay,
  },
};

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
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
