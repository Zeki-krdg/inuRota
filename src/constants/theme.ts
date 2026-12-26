// İnüRota tema paletleri: Varsayılan (Sarı-Beyaz) ve İnönü Laciverti
export type ThemeName = 'yellow' | 'inonu';

export interface ThemePalette {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryContrast: string; // primary uzerindeki yazi ve ikon rengi
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  danger: string;
  dangerLight: string;
  success: string;
  successLight: string;
  white: string;
  statusBarStyle: 'dark' | 'light';
}

export const THEMES: Record<ThemeName, ThemePalette> = {
  yellow: {
    primary: '#FFC107',
    primaryDark: '#E0A800',
    primaryLight: '#FFF4CC',
    primaryContrast: '#212121',
    background: '#FFFFFF',
    surface: '#FFFBEA',
    text: '#212121',
    textMuted: '#6B6B6B',
    border: '#F1E3A6',
    danger: '#C62828',
    dangerLight: '#FDECEA',
    success: '#2E7D32',
    successLight: '#E8F5E9',
    white: '#FFFFFF',
    statusBarStyle: 'dark',
  },
  inonu: {
    primary: '#0F3460',
    primaryDark: '#0A2547',
    primaryLight: '#E6EEF8',
    primaryContrast: '#FFFFFF',
    background: '#FFFFFF',
    surface: '#F4F7FB',
    text: '#0F172A',
    textMuted: '#5B6B82',
    border: '#D5E0EE',
    danger: '#C62828',
    dangerLight: '#FDECEA',
    success: '#15803D',
    successLight: '#DCFCE7',
    white: '#FFFFFF',
    statusBarStyle: 'light',
  },
};

// Geriye donuk varsayilan referans
export const Colors = THEMES.yellow;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};
