import type {
  BrandConfig,
  RadiusScale,
  SemanticColor,
  SemanticPalette,
  ShadowScale,
  SpacingScale,
  TypeStyle,
  TypeStyleName,
  TypographyScale,
} from '@/types/brand'

type CssVariables = Record<string, string>

const semanticNames = ['success', 'warning', 'error', 'info'] as const

function getOrCreateMeta(name: string): HTMLMetaElement {
  const existing = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (existing) return existing

  const meta = document.createElement('meta')
  meta.name = name
  document.head.appendChild(meta)
  return meta
}

function addPaletteVariables(vars: CssVariables, brand: BrandConfig): void {
  const { palette, typography } = brand

  vars['--brand-background'] = palette.background.primary
  vars['--brand-background-secondary'] = palette.background.secondary
  vars['--brand-background-elevated'] = palette.background.elevated

  vars['--brand-surface'] = palette.surface.default
  vars['--brand-surface-elevated'] = palette.surface.elevated
  vars['--brand-surface-muted'] = palette.surface.muted

  vars['--brand-primary'] = palette.red.primary
  vars['--brand-primary-hover'] = palette.red.hover
  vars['--brand-primary-active'] = palette.red.active
  vars['--brand-primary-subtle'] = palette.red.subtle

  vars['--brand-text'] = palette.text.primary
  vars['--brand-text-secondary'] = palette.text.secondary
  vars['--brand-text-muted'] = palette.text.muted
  vars['--brand-text-inverse'] = palette.text.inverse

  vars['--brand-border'] = palette.border.default
  vars['--brand-border-subtle'] = palette.border.subtle
  vars['--brand-border-strong'] = palette.border.strong

  vars['--brand-font-en'] = typography.englishStack
  vars['--brand-font-ar'] = typography.arabicStack
}

function addSemanticVariables(vars: CssVariables, semantic: SemanticPalette): void {
  for (const name of semanticNames) {
    const color: SemanticColor = semantic[name]
    vars[`--brand-${name}`] = color.default
    vars[`--brand-${name}-background`] = color.background
    vars[`--brand-${name}-border`] = color.border
    vars[`--brand-${name}-text`] = color.text
  }
}

function addTypographyVariables(vars: CssVariables, scale: TypographyScale): void {
  for (const name of Object.keys(scale) as TypeStyleName[]) {
    const style: TypeStyle = scale[name]
    vars[`--brand-type-${name}-size`] = style.size
    vars[`--brand-type-${name}-weight`] = String(style.weight)
    vars[`--brand-type-${name}-leading`] = style.leading
    vars[`--brand-type-${name}-tracking`] = style.tracking
  }
}

function addSpacingVariables(vars: CssVariables, spacing: SpacingScale): void {
  for (const [step, value] of Object.entries(spacing)) {
    vars[`--brand-space-${step}`] = value
  }
}

function addRadiusVariables(vars: CssVariables, radius: RadiusScale): void {
  for (const [name, value] of Object.entries(radius)) {
    vars[`--brand-radius-${name}`] = value
  }
}

function addShadowVariables(vars: CssVariables, shadow: ShadowScale): void {
  for (const [name, value] of Object.entries(shadow)) {
    vars[`--brand-shadow-${name}`] = value
  }
}

function collectCssVariables(brand: BrandConfig): CssVariables {
  const vars: CssVariables = {}
  addPaletteVariables(vars, brand)
  addSemanticVariables(vars, brand.semantic)
  addTypographyVariables(vars, brand.typography.scale)
  addSpacingVariables(vars, brand.spacing)
  addRadiusVariables(vars, brand.radius)
  addShadowVariables(vars, brand.shadow)
  return vars
}

/**
 * Publishes brand values as CSS custom properties before React renders,
 * so themed styles are available on the very first paint.
 */
export function applyBrandToDocument(brand: BrandConfig): void {
  const root = document.documentElement

  for (const [name, value] of Object.entries(collectCssVariables(brand))) {
    root.style.setProperty(name, value)
  }

  document.title = brand.name
  getOrCreateMeta('theme-color').content = brand.colors.background
  getOrCreateMeta('description').content = `${brand.name} — ${brand.descriptor}`
}
