export interface BrandColors {
  readonly background: string
  readonly surface: string
  readonly primary: string
  readonly text: string
}

export interface BackgroundPalette {
  readonly primary: string
  readonly secondary: string
  readonly elevated: string
}

export interface SurfacePalette {
  readonly default: string
  readonly elevated: string
  readonly muted: string
}

export interface RedPalette {
  readonly primary: string
  readonly hover: string
  readonly active: string
  readonly subtle: string
}

export interface TextPalette {
  readonly primary: string
  readonly secondary: string
  readonly muted: string
  readonly inverse: string
}

export interface BorderPalette {
  readonly default: string
  readonly subtle: string
  readonly strong: string
}

export interface BrandPalette {
  readonly background: BackgroundPalette
  readonly surface: SurfacePalette
  readonly red: RedPalette
  readonly text: TextPalette
  readonly border: BorderPalette
}

export interface SemanticColor {
  readonly default: string
  readonly background: string
  readonly border: string
  readonly text: string
}

export interface SemanticPalette {
  readonly success: SemanticColor
  readonly warning: SemanticColor
  readonly error: SemanticColor
  readonly info: SemanticColor
}

export interface TypeStyle {
  readonly size: string
  readonly weight: number
  readonly leading: string
  readonly tracking: string
}

export type TypeStyleName =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'body-large'
  | 'body'
  | 'body-small'
  | 'caption'
  | 'label'
  | 'overline'

export type TypographyScale = Readonly<Record<TypeStyleName, TypeStyle>>

export interface BrandTypography {
  readonly english: string
  readonly arabic: string
  readonly englishStack: string
  readonly arabicStack: string
  readonly scale: TypographyScale
}

export type SpacingStep = 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16 | 20

export type SpacingScale = Readonly<Record<SpacingStep, string>>

export type RadiusName = 'sm' | 'md' | 'lg' | 'xl' | 'card' | 'modal' | 'full'

export type RadiusScale = Readonly<Record<RadiusName, string>>

export type ShadowName = 'subtle' | 'card' | 'dropdown' | 'modal' | 'focus'

export type ShadowScale = Readonly<Record<ShadowName, string>>

export interface BrandConfig {
  readonly name: string
  readonly descriptor: string
  readonly colors: BrandColors
  readonly palette: BrandPalette
  readonly semantic: SemanticPalette
  readonly typography: BrandTypography
  readonly spacing: SpacingScale
  readonly radius: RadiusScale
  readonly shadow: ShadowScale
  readonly whatsappNumber: string
}
