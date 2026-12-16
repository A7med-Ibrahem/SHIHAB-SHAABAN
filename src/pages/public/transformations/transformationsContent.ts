export interface TransformationsWhatsAppAction {
  readonly id: string
  readonly labelKey: string
  readonly messageKey: string
}

export const transformationsSectionIds = {
  heroTitle: 'transformations-hero-title',
  galleryTitle: 'transformations-gallery-title',
  standardsTitle: 'transformations-standards-title',
  ctaTitle: 'transformations-cta-title',
} as const

export const transformationsWhatsAppActions = {
  hero: {
    id: 'hero',
    labelKey: 'transformations.whatsapp.heroLabel',
    messageKey: 'transformations.whatsapp.heroMessage',
  },
  empty: {
    id: 'empty',
    labelKey: 'transformations.whatsapp.emptyLabel',
    messageKey: 'transformations.whatsapp.emptyMessage',
  },
  final: {
    id: 'final',
    labelKey: 'transformations.whatsapp.finalLabel',
    messageKey: 'transformations.whatsapp.finalMessage',
  },
} as const satisfies Record<string, TransformationsWhatsAppAction>
