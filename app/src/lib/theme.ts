// Langage visuel « Encre » : papier chaud + encre profonde, un seul accent champagne.
// Toutes les valeurs de couleur, d'espace et de typographie viennent d'ici : un écran ne code jamais
// une couleur en dur (sauf les logos de banques et la palette des catégories).
import { useColorScheme } from 'react-native';

/** Familles chargées par `useFonts` (voir app/_layout.tsx). Ne jamais poser `fontWeight` avec elles. */
export const FONT = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  serif: 'InstrumentSerif_400Regular',
  serifItalic: 'InstrumentSerif_400Italic',
} as const;

/** Échelle typographique : tailles et interlignes prêts à l'emploi. */
export const TEXT = {
  /** Montant héros (chiffres serif). */
  display: { fontFamily: FONT.serif, fontSize: 46, lineHeight: 52, letterSpacing: -0.5 },
  displaySmall: { fontFamily: FONT.serif, fontSize: 36, lineHeight: 42, letterSpacing: -0.3 },
  /** Titre d'écran. */
  h1: { fontFamily: FONT.serif, fontSize: 32, lineHeight: 36, letterSpacing: -0.2 },
  h2: { fontFamily: FONT.serif, fontSize: 26, lineHeight: 30 },
  /** Accroche en italique, pour une phrase de marque. */
  serifItalic: { fontFamily: FONT.serifItalic, fontSize: 19, lineHeight: 26 },
  /** Titre de bloc / de carte. */
  title: { fontFamily: FONT.semibold, fontSize: 16, lineHeight: 21, letterSpacing: -0.1 },
  body: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 21 },
  bodyMedium: { fontFamily: FONT.medium, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18 },
  smallMedium: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 18 },
  /** Chiffres alignés (montants, pourcentages). */
  amount: { fontFamily: FONT.semibold, fontSize: 16, lineHeight: 21, letterSpacing: -0.1, fontVariant: ['tabular-nums'] as const },
  amountSmall: { fontFamily: FONT.semibold, fontSize: 14, lineHeight: 19, fontVariant: ['tabular-nums'] as const },
  /** Étiquette de section, en capitales espacées. */
  label: { fontFamily: FONT.medium, fontSize: 11, lineHeight: 14, letterSpacing: 1.1, textTransform: 'uppercase' as const },
  micro: { fontFamily: FONT.medium, fontSize: 11, lineHeight: 15 },
} as const;

export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 36 } as const;
export const RADIUS = { sm: 10, md: 14, lg: 20, xl: 26, pill: 999 } as const;

const light = {
  scheme: 'light' as const,
  bg: '#F4F1EA',
  card: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#FBF9F5',
  sunken: '#EDE9E0',
  text: '#14161B',
  muted: '#6E7480',
  faint: '#969CA7',
  border: '#E5DFD3',
  hairline: '#ECE7DC',
  primary: '#7A5A2E',
  primaryText: '#FFFFFF',
  accent: '#8A6636',
  accentSoft: '#F1E7D6',
  accentBorder: '#DCC7A5',
  success: '#0A7D5A',
  danger: '#B3303C',
  warning: '#8A5B00',
  tag: '#F1EEE7',
  gainSoft: '#E4F3EC',
  lossSoft: '#FBE7E8',
  warnSoft: '#FBF0D9',
  overlay: 'rgba(17, 18, 22, 0.42)',
  shadow: '#2A2114',
  heroText: '#F8F5EF',
  heroMuted: 'rgba(248, 245, 239, 0.66)',
  heroLine: 'rgba(242, 221, 180, 0.5)',
  chart: '#8A6636',
  chartSoft: 'rgba(138, 102, 54, 0.16)',
};

export type Theme = Omit<typeof light, 'scheme'> & { scheme: 'light' | 'dark' };

const dark: Theme = {
  ...light,
  scheme: 'dark',
  bg: '#08090C',
  card: '#0F1116',
  surface: '#0F1116',
  surfaceAlt: '#151821',
  sunken: '#1B1F29',
  text: '#F2F4F8',
  muted: '#8E97A6',
  faint: '#6A7382',
  border: '#21262F',
  hairline: '#1A1E26',
  primary: '#E7C99B',
  primaryText: '#0A0B0E',
  accent: '#E7C99B',
  accentSoft: 'rgba(231, 201, 155, 0.12)',
  accentBorder: 'rgba(231, 201, 155, 0.28)',
  success: '#4BE0A6',
  danger: '#FF8A94',
  warning: '#F6C964',
  tag: '#1B1F29',
  gainSoft: 'rgba(75, 224, 166, 0.12)',
  lossSoft: 'rgba(255, 138, 148, 0.12)',
  warnSoft: 'rgba(246, 201, 100, 0.12)',
  overlay: 'rgba(4, 5, 8, 0.66)',
  shadow: '#000000',
  heroText: '#F8F5EF',
  heroMuted: 'rgba(248, 245, 239, 0.62)',
  heroLine: 'rgba(242, 221, 180, 0.45)',
  chart: '#E7C99B',
  chartSoft: 'rgba(231, 201, 155, 0.14)',
};

/** Dégradé de la carte héros, identique dans les deux thèmes : une carte d'encre posée sur la page. */
export const HERO = {
  from: '#2C313A',
  via: '#171A21',
  to: '#0D0F14',
  glow: '#E7C99B',
} as const;

/** Dégradé des boutons principaux et de la pastille active (champagne brossé). */
export const GOLD = ['#F6E5C4', '#E3C089', '#C79A5C'] as const;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** Ombres : discrètes sur papier, absentes sur encre (la profondeur vient des surfaces). */
export function shadow(t: Theme, level: 'card' | 'float' = 'card') {
  if (t.scheme === 'dark') return {};
  return level === 'float'
    ? { shadowColor: t.shadow, shadowOpacity: 0.1, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 6 }
    : { shadowColor: t.shadow, shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 };
}

type BankMeta = { short: string; color: string };

const BANKS: Record<string, BankMeta> = {
  'Société Générale': { short: 'SG', color: '#E30613' },
  Revolut: { short: 'R', color: '#3B3F46' },
  'BNP Paribas': { short: 'BNP', color: '#00915A' },
  Fortuneo: { short: 'F', color: '#00A19A' },
  'Trade Republic': { short: 'TR', color: '#3F3F46' },
  'Crédit Agricole': { short: 'CA', color: '#0B6E4F' },
  'La Banque Postale': { short: 'LBP', color: '#1E4E9C' },
  'Crédit Mutuel': { short: 'CM', color: '#0E4C92' },
  'Caisse d’Épargne': { short: 'CE', color: '#B01B2E' },
  BoursoBank: { short: 'BB', color: '#0A0F2C' },
  Hello: { short: 'H', color: '#00D1B2' },
  N26: { short: 'N26', color: '#2B2B2B' },
  Monabanq: { short: 'MB', color: '#0F5EA8' },
  LCL: { short: 'LCL', color: '#0F4C8A' },
  'Banque Populaire': { short: 'BP', color: '#0B4EA2' },
  CIC: { short: 'CIC', color: '#0B4EA2' },
  HSBC: { short: 'HSBC', color: '#DB0011' },
  Wise: { short: 'W', color: '#1B8A4B' },
  'Interactive Brokers': { short: 'IB', color: '#D81222' },
};

export function bankMeta(bank: string): BankMeta {
  return BANKS[bank] ?? { short: bank.slice(0, 2).toUpperCase(), color: '#6B7280' };
}

/** Nom court pour les filtres et sous-titres : « SG », « BNP », « Revolut »… */
export function bankShortName(bank: string): string {
  const m = bankMeta(bank);
  return m.short.length > 1 ? m.short : bank;
}

/** Couleur sémantique d'un montant (positif = gain, négatif = perte, nul = neutre). */
export function amountColor(t: Theme, v: number | null | undefined): string {
  if (v == null || v === 0) return t.muted;
  return v > 0 ? t.success : t.danger;
}
