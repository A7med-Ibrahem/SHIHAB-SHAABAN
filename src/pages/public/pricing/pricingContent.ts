export type PricingIconKey = 'dumbbell' | 'laptop' | 'transformation' | 'nutrition'

export type PricingPackageId =
  | 'personalTraining'
  | 'onlineCoaching'
  | 'transformationProgram'
  | 'nutritionGuidance'

export type PricingFormat = 'online' | 'offline' | 'both'

export interface PricingPackage {
  readonly id: PricingPackageId
  readonly icon: PricingIconKey
  readonly nameKey: string
  readonly taglineKey: string
  readonly audienceKey: string
  readonly format: PricingFormat
  /** `null` until the coach supplies a verified price. Never invent a number. */
  readonly priceEgp: number | null
  readonly featureKeys: readonly string[]
  readonly featured: boolean
  readonly whatsappKey: 'personalTraining' | 'online' | 'transformation' | 'nutrition'
}

export interface PackageComparisonRow {
  readonly id: string
  readonly labelKey: string
  readonly included: Record<PricingPackageId, boolean>
}

export interface PricingIncludedItem {
  readonly id: string
  readonly titleKey: string
  readonly descriptionKey: string
}

export interface PricingOption {
  readonly id: 'online' | 'offline'
  readonly icon: PricingIconKey
  readonly titleKey: string
  readonly descriptionKey: string
  readonly pointKeys: readonly string[]
}

export interface PricingFaqItem {
  readonly id: string
  readonly questionKey: string
  readonly answerKey: string
}

export interface PricingWhatsAppAction {
  readonly id: string
  readonly labelKey: string
  readonly messageKey: string
}

export const pricingSectionIds = {
  heroTitle: 'pricing-hero-title',
  packagesTitle: 'pricing-packages-title',
  comparisonTitle: 'pricing-comparison-title',
  includedTitle: 'pricing-included-title',
  optionsTitle: 'pricing-options-title',
  faqTitle: 'pricing-faq-title',
  ctaTitle: 'pricing-cta-title',
} as const

export const pricingPackages: readonly PricingPackage[] = [
  {
    id: 'personalTraining',
    icon: 'dumbbell',
    nameKey: 'pricing.packages.items.personalTraining.name',
    taglineKey: 'pricing.packages.items.personalTraining.tagline',
    audienceKey: 'pricing.packages.items.personalTraining.audience',
    format: 'both',
    priceEgp: null,
    featureKeys: [
      'pricing.features.consultation',
      'pricing.features.individualPlan',
      'pricing.features.technique',
      'pricing.features.nutrition',
      'pricing.features.followUp',
    ],
    featured: true,
    whatsappKey: 'personalTraining',
  },
  {
    id: 'onlineCoaching',
    icon: 'laptop',
    nameKey: 'pricing.packages.items.onlineCoaching.name',
    taglineKey: 'pricing.packages.items.onlineCoaching.tagline',
    audienceKey: 'pricing.packages.items.onlineCoaching.audience',
    format: 'online',
    priceEgp: null,
    featureKeys: [
      'pricing.features.consultation',
      'pricing.features.individualPlan',
      'pricing.features.followUp',
      'pricing.features.progressReview',
      'pricing.features.whatsapp',
    ],
    featured: false,
    whatsappKey: 'online',
  },
  {
    id: 'transformationProgram',
    icon: 'transformation',
    nameKey: 'pricing.packages.items.transformationProgram.name',
    taglineKey: 'pricing.packages.items.transformationProgram.tagline',
    audienceKey: 'pricing.packages.items.transformationProgram.audience',
    format: 'both',
    priceEgp: null,
    featureKeys: [
      'pricing.features.consultation',
      'pricing.features.individualPlan',
      'pricing.features.nutrition',
      'pricing.features.followUp',
      'pricing.features.progressReview',
    ],
    featured: false,
    whatsappKey: 'transformation',
  },
  {
    id: 'nutritionGuidance',
    icon: 'nutrition',
    nameKey: 'pricing.packages.items.nutritionGuidance.name',
    taglineKey: 'pricing.packages.items.nutritionGuidance.tagline',
    audienceKey: 'pricing.packages.items.nutritionGuidance.audience',
    format: 'online',
    priceEgp: null,
    featureKeys: [
      'pricing.features.consultation',
      'pricing.features.nutrition',
      'pricing.features.followUp',
      'pricing.features.whatsapp',
    ],
    featured: false,
    whatsappKey: 'nutrition',
  },
]

export const packageComparisonRows: readonly PackageComparisonRow[] = [
  {
    id: 'consultation',
    labelKey: 'pricing.features.consultation',
    included: {
      personalTraining: true,
      onlineCoaching: true,
      transformationProgram: true,
      nutritionGuidance: true,
    },
  },
  {
    id: 'individualPlan',
    labelKey: 'pricing.features.individualPlan',
    included: {
      personalTraining: true,
      onlineCoaching: true,
      transformationProgram: true,
      nutritionGuidance: false,
    },
  },
  {
    id: 'technique',
    labelKey: 'pricing.features.technique',
    included: {
      personalTraining: true,
      onlineCoaching: false,
      transformationProgram: true,
      nutritionGuidance: false,
    },
  },
  {
    id: 'nutrition',
    labelKey: 'pricing.features.nutrition',
    included: {
      personalTraining: true,
      onlineCoaching: true,
      transformationProgram: true,
      nutritionGuidance: true,
    },
  },
  {
    id: 'followUp',
    labelKey: 'pricing.features.followUp',
    included: {
      personalTraining: true,
      onlineCoaching: true,
      transformationProgram: true,
      nutritionGuidance: true,
    },
  },
  {
    id: 'progressReview',
    labelKey: 'pricing.features.progressReview',
    included: {
      personalTraining: true,
      onlineCoaching: true,
      transformationProgram: true,
      nutritionGuidance: false,
    },
  },
  {
    id: 'whatsapp',
    labelKey: 'pricing.features.whatsapp',
    included: {
      personalTraining: true,
      onlineCoaching: true,
      transformationProgram: true,
      nutritionGuidance: true,
    },
  },
]

export const pricingIncludedItems: readonly PricingIncludedItem[] = [
  {
    id: 'assessment',
    titleKey: 'pricing.included.items.assessment.title',
    descriptionKey: 'pricing.included.items.assessment.description',
  },
  {
    id: 'plan',
    titleKey: 'pricing.included.items.plan.title',
    descriptionKey: 'pricing.included.items.plan.description',
  },
  {
    id: 'technique',
    titleKey: 'pricing.included.items.technique.title',
    descriptionKey: 'pricing.included.items.technique.description',
  },
  {
    id: 'nutrition',
    titleKey: 'pricing.included.items.nutrition.title',
    descriptionKey: 'pricing.included.items.nutrition.description',
  },
  {
    id: 'followUp',
    titleKey: 'pricing.included.items.followUp.title',
    descriptionKey: 'pricing.included.items.followUp.description',
  },
  {
    id: 'communication',
    titleKey: 'pricing.included.items.communication.title',
    descriptionKey: 'pricing.included.items.communication.description',
  },
]

export const pricingOptions: readonly PricingOption[] = [
  {
    id: 'online',
    icon: 'laptop',
    titleKey: 'pricing.options.online.title',
    descriptionKey: 'pricing.options.online.description',
    pointKeys: [
      'pricing.options.online.points.plan',
      'pricing.options.online.points.guidance',
      'pricing.options.online.points.review',
    ],
  },
  {
    id: 'offline',
    icon: 'dumbbell',
    titleKey: 'pricing.options.offline.title',
    descriptionKey: 'pricing.options.offline.description',
    pointKeys: [
      'pricing.options.offline.points.direct',
      'pricing.options.offline.points.form',
      'pricing.options.offline.points.plan',
    ],
  },
]

export const pricingFaqItems: readonly PricingFaqItem[] = [
  {
    id: 'start',
    questionKey: 'pricing.faq.items.start.question',
    answerKey: 'pricing.faq.items.start.answer',
  },
  {
    id: 'pricing',
    questionKey: 'pricing.faq.items.pricing.question',
    answerKey: 'pricing.faq.items.pricing.answer',
  },
  {
    id: 'payment',
    questionKey: 'pricing.faq.items.payment.question',
    answerKey: 'pricing.faq.items.payment.answer',
  },
  {
    id: 'format',
    questionKey: 'pricing.faq.items.format.question',
    answerKey: 'pricing.faq.items.format.answer',
  },
  {
    id: 'beginner',
    questionKey: 'pricing.faq.items.beginner.question',
    answerKey: 'pricing.faq.items.beginner.answer',
  },
]

export const pricingWhatsAppActions = {
  hero: {
    id: 'hero',
    labelKey: 'pricing.whatsapp.heroLabel',
    messageKey: 'pricing.whatsapp.heroMessage',
  },
  personalTraining: {
    id: 'personalTraining',
    labelKey: 'pricing.whatsapp.packageLabel',
    messageKey: 'pricing.whatsapp.personalTrainingMessage',
  },
  online: {
    id: 'online',
    labelKey: 'pricing.whatsapp.packageLabel',
    messageKey: 'pricing.whatsapp.onlinePackageMessage',
  },
  transformation: {
    id: 'transformation',
    labelKey: 'pricing.whatsapp.packageLabel',
    messageKey: 'pricing.whatsapp.transformationMessage',
  },
  nutrition: {
    id: 'nutrition',
    labelKey: 'pricing.whatsapp.packageLabel',
    messageKey: 'pricing.whatsapp.nutritionMessage',
  },
  onlineOption: {
    id: 'onlineOption',
    labelKey: 'pricing.whatsapp.onlineLabel',
    messageKey: 'pricing.whatsapp.onlineMessage',
  },
  offlineOption: {
    id: 'offlineOption',
    labelKey: 'pricing.whatsapp.offlineLabel',
    messageKey: 'pricing.whatsapp.offlineMessage',
  },
  final: {
    id: 'final',
    labelKey: 'pricing.whatsapp.finalLabel',
    messageKey: 'pricing.whatsapp.finalMessage',
  },
} as const satisfies Record<string, PricingWhatsAppAction>
