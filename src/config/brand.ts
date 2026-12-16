import type {
  BrandConfig,
  BrandPalette,
  RadiusScale,
  SemanticColor,
  SemanticPalette,
  ShadowScale,
  SpacingScale,
  TypographyScale,
} from '@/types/brand'
import { rgba } from '@/utils/color'

/**
 * Single source of truth for brand identity and design tokens.
 * Values are published as CSS custom properties at startup (see
 * utils/applyBrand.ts) and exposed to React through the BrandProvider.
 */

const deepBlack = '#101010'
const charcoal = '#2A2A2A'
const performanceRed = '#D62828'
const offWhite = '#F5F5F5'

const englishFont = 'Montserrat'
const arabicFont = 'Cairo'

const palette: BrandPalette = {
  background: {
    primary: deepBlack,
    secondary: '#151515',
    elevated: '#1B1B1B',
  },
  surface: {
    default: charcoal,
    elevated: '#323232',
    muted: '#222222',
  },
  red: {
    primary: performanceRed,
    hover: '#B91F26',
    active: '#981B22',
    subtle: rgba(performanceRed, 0.12),
  },
  text: {
    primary: offWhite,
    secondary: '#B3B3B3',
    muted: '#858585',
    inverse: deepBlack,
  },
  border: {
    default: '#343434',
    subtle: '#292929',
    strong: '#484848',
  },
}

function semanticColor(base: string, text: string): SemanticColor {
  return {
    default: base,
    background: rgba(base, 0.12),
    border: rgba(base, 0.35),
    text,
  }
}

const semantic: SemanticPalette = {
  success: semanticColor('#34D399', '#6EE7B7'),
  warning: semanticColor('#FBBF24', '#FCD34D'),
  error: semanticColor('#F87171', '#FCA5A5'),
  info: semanticColor('#60A5FA', '#93C5FD'),
}

const typographyScale: TypographyScale = {
  display: { size: '3.5rem', weight: 800, leading: '1.05', tracking: '-0.04em' },
  h1: { size: '2.75rem', weight: 800, leading: '1.1', tracking: '-0.03em' },
  h2: { size: '2.25rem', weight: 700, leading: '1.15', tracking: '-0.025em' },
  h3: { size: '1.75rem', weight: 700, leading: '1.2', tracking: '-0.02em' },
  h4: { size: '1.375rem', weight: 600, leading: '1.3', tracking: '-0.015em' },
  'body-large': { size: '1.125rem', weight: 500, leading: '1.6', tracking: '0em' },
  body: { size: '1rem', weight: 400, leading: '1.6', tracking: '0em' },
  'body-small': { size: '0.875rem', weight: 400, leading: '1.5', tracking: '0em' },
  caption: { size: '0.75rem', weight: 500, leading: '1.4', tracking: '0.01em' },
  label: { size: '0.8125rem', weight: 600, leading: '1.4', tracking: '0.02em' },
  overline: { size: '0.6875rem', weight: 700, leading: '1.4', tracking: '0.14em' },
}

const spacing: SpacingScale = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
  20: '80px',
}

const radius: RadiusScale = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  card: '14px',
  modal: '20px',
  full: '9999px',
}

const shadow: ShadowScale = {
  subtle: '0 1px 2px rgb(0 0 0 / 0.28)',
  card: '0 8px 24px rgb(0 0 0 / 0.28)',
  dropdown: '0 12px 32px rgb(0 0 0 / 0.36)',
  modal: '0 24px 64px rgb(0 0 0 / 0.48)',
  focus: '0 0 0 2px var(--brand-background), 0 0 0 4px var(--brand-primary)',
}

export const brand: BrandConfig = {
  name: 'SHIHAB SHAABAN',
  descriptor: 'PERSONAL TRAINING & FITNESS COACHING',
  colors: {
    background: palette.background.primary,
    surface: palette.surface.default,
    primary: palette.red.primary,
    text: palette.text.primary,
  },
  palette,
  semantic,
  typography: {
    english: englishFont,
    arabic: arabicFont,
    englishStack: `"${englishFont}", system-ui, -apple-system, "Segoe UI", sans-serif`,
    arabicStack: `"${arabicFont}", "Segoe UI", Tahoma, sans-serif`,
    scale: typographyScale,
  },
  spacing,
  radius,
  shadow,
  whatsappNumber: '+201024820805',
}
