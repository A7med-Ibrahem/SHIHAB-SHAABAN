export interface TestimonialsWhatsAppAction {
  readonly id: string
  readonly labelKey: string
  readonly messageKey: string
}

export const testimonialsSectionIds = {
  heroTitle: 'testimonials-hero-title',
  standardsTitle: 'testimonials-standards-title',
  listTitle: 'testimonials-list-title',
  ctaTitle: 'testimonials-cta-title',
} as const

export const testimonialsWhatsAppActions = {
  hero: {
    id: 'hero',
    labelKey: 'testimonials.whatsapp.heroLabel',
    messageKey: 'testimonials.whatsapp.heroMessage',
  },
  empty: {
    id: 'empty',
    labelKey: 'testimonials.whatsapp.emptyLabel',
    messageKey: 'testimonials.whatsapp.emptyMessage',
  },
  final: {
    id: 'final',
    labelKey: 'testimonials.whatsapp.finalLabel',
    messageKey: 'testimonials.whatsapp.finalMessage',
  },
} as const satisfies Record<string, TestimonialsWhatsAppAction>
