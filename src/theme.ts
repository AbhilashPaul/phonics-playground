import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  background: '#F4EFE6',
  backgroundDeep: '#E9E0D2',
  surface: '#FFFFFF',
  surfaceMuted: '#FBF8F3',
  tile: '#FFFDF9',
  tileBorder: '#E4D7C5',
  accent: '#C45B2A',
  accentSoft: '#F0D0BC',
  accentMuted: '#F8E8DC',
  selected: '#C45B2A',
  text: '#2B241C',
  textMuted: '#6E6358',
  onAccent: '#FFFFFF',
  vowel: '#D14B42',
  vowelSoft: '#F8E6E3',
  consonant: '#1F8A7C',
  consonantSoft: '#DCEEEC',
  line: '#E3D6C6',
  star: '#C9922A',
  shadow: '#2B241C',
} as const;

export const space = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  tile: 18,
  card: 28,
  hero: 32,
  pill: 999,
} as const;

export const size = {
  tile: 78,
  tileCompact: 64,
  hero: 148,
  gridMax: 588,
  contentMax: 640,
  slot: 96,
  blend: 92,
  historySide: 312,
} as const;

export const fontSize = {
  tile: 34,
  slot: 40,
  hero: 76,
  title: 28,
  hint: 20,
  body: 17,
  caption: 13,
} as const;

export const fontWeight = {
  medium: '600',
  bold: '700',
  heavy: '800',
} as const;

export const borderWidth = {
  hairline: 1,
  tile: 2,
  hero: 2,
} as const;

export const fontFamily: TextStyle['fontFamily'] = Platform.select({
  web: '"Avenir Next", "Segoe UI", ui-sans-serif, system-ui, sans-serif',
  ios: 'Avenir Next',
  default: undefined,
});

export const elevation = {
  card: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  } satisfies ViewStyle,
  tile: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  } satisfies ViewStyle,
  button: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 4,
  } satisfies ViewStyle,
} as const;
