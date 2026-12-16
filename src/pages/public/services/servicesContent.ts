import { servicesImages } from '@/config/imageAssets'
import type { MediaAsset } from '@/types/media'

export type ServiceIconKey = 'dumbbell' | 'laptop' | 'nutrition' | 'transformation'

export type ServiceWhatsAppKey =
  | 'personalTraining'
  | 'online'
  | 'nutrition'
  | 'transformation'

export interface ServiceOffering {
  readonly id: string
  readonly icon: ServiceIconKey
  readonly titleKey: string
  readonly descriptionKey: string
  readonly pointKeys: readonly string[]
  readonly whatsappKey: ServiceWhatsAppKey
  readonly image: MediaAsset
}

export interface ServiceProcessStep {
  readonly id: string
  readonly number: string
  readonly titleKey: string
  readonly descriptionKey: string
}

export interface ServiceFormat {
  readonly id: 'online' | 'offline'
  readonly icon: ServiceIconKey
  readonly titleKey: string
  readonly descriptionKey: string
  readonly pointKeys: readonly string[]
  readonly whatsappKey: 'onlineFormat' | 'offlineFormat'
}

export interface ServiceAudiencePoint {
  readonly id: string
  readonly titleKey: string
  readonly descriptionKey: string
}

export interface ServiceWhatsAppAction {
  readonly id: string
  readonly labelKey: string
  readonly messageKey: string
}

export const servicesSectionIds = {
  heroTitle: 'services-hero-title',
  offeringsTitle: 'services-offerings-title',
  processTitle: 'services-process-title',
  formatsTitle: 'services-formats-title',
  audienceTitle: 'services-audience-title',
  ctaTitle: 'services-cta-title',
} as const

export const serviceOfferings: readonly ServiceOffering[] = [
  {
    id: 'personalTraining',
    icon: 'dumbbell',
    titleKey: 'services.offerings.items.personalTraining.title',
    descriptionKey: 'services.offerings.items.personalTraining.description',
    pointKeys: [
      'services.offerings.items.personalTraining.points.plan',
      'services.offerings.items.personalTraining.points.form',
      'services.offerings.items.personalTraining.points.progress',
    ],
    whatsappKey: 'personalTraining',
    image: servicesImages.personalTraining,
  },
  {
    id: 'onlineCoaching',
    icon: 'laptop',
    titleKey: 'services.offerings.items.onlineCoaching.title',
    descriptionKey: 'services.offerings.items.onlineCoaching.description',
    pointKeys: [
      'services.offerings.items.onlineCoaching.points.plan',
      'services.offerings.items.onlineCoaching.points.guidance',
      'services.offerings.items.onlineCoaching.points.review',
    ],
    whatsappKey: 'online',
    image: servicesImages.onlineCoaching,
  },
  {
    id: 'nutritionGuidance',
    icon: 'nutrition',
    titleKey: 'services.offerings.items.nutritionGuidance.title',
    descriptionKey: 'services.offerings.items.nutritionGuidance.description',
    pointKeys: [
      'services.offerings.items.nutritionGuidance.points.habits',
      'services.offerings.items.nutritionGuidance.points.structure',
      'services.offerings.items.nutritionGuidance.points.guidance',
    ],
    whatsappKey: 'nutrition',
    image: servicesImages.nutritionGuidance,
  },
  {
    id: 'transformationPrograms',
    icon: 'transformation',
    titleKey: 'services.offerings.items.transformationPrograms.title',
    descriptionKey: 'services.offerings.items.transformationPrograms.description',
    pointKeys: [
      'services.offerings.items.transformationPrograms.points.structure',
      'services.offerings.items.transformationPrograms.points.phases',
      'services.offerings.items.transformationPrograms.points.review',
    ],
    whatsappKey: 'transformation',
    image: servicesImages.transformationPrograms,
  },
]

export const serviceProcessSteps: readonly ServiceProcessStep[] = [
  {
    id: 'conversation',
    number: '01',
    titleKey: 'services.process.steps.conversation.title',
    descriptionKey: 'services.process.steps.conversation.description',
  },
  {
    id: 'plan',
    number: '02',
    titleKey: 'services.process.steps.plan.title',
    descriptionKey: 'services.process.steps.plan.description',
  },
  {
    id: 'follow',
    number: '03',
    titleKey: 'services.process.steps.follow.title',
    descriptionKey: 'services.process.steps.follow.description',
  },
  {
    id: 'adjust',
    number: '04',
    titleKey: 'services.process.steps.adjust.title',
    descriptionKey: 'services.process.steps.adjust.description',
  },
]

export const serviceFormats: readonly ServiceFormat[] = [
  {
    id: 'online',
    icon: 'laptop',
    titleKey: 'services.formats.online.title',
    descriptionKey: 'services.formats.online.description',
    pointKeys: [
      'services.formats.online.points.plan',
      'services.formats.online.points.guidance',
      'services.formats.online.points.review',
    ],
    whatsappKey: 'onlineFormat',
  },
  {
    id: 'offline',
    icon: 'dumbbell',
    titleKey: 'services.formats.offline.title',
    descriptionKey: 'services.formats.offline.description',
    pointKeys: [
      'services.formats.offline.points.direct',
      'services.formats.offline.points.form',
      'services.formats.offline.points.plan',
    ],
    whatsappKey: 'offlineFormat',
  },
]

export const serviceAudiencePoints: readonly ServiceAudiencePoint[] = [
  {
    id: 'goals',
    titleKey: 'services.audience.points.goals.title',
    descriptionKey: 'services.audience.points.goals.description',
  },
  {
    id: 'experience',
    titleKey: 'services.audience.points.experience.title',
    descriptionKey: 'services.audience.points.experience.description',
  },
  {
    id: 'routines',
    titleKey: 'services.audience.points.routines.title',
    descriptionKey: 'services.audience.points.routines.description',
  },
  {
    id: 'commitment',
    titleKey: 'services.audience.points.commitment.title',
    descriptionKey: 'services.audience.points.commitment.description',
  },
]

export const servicesWhatsAppActions = {
  hero: {
    id: 'hero',
    labelKey: 'services.whatsapp.heroLabel',
    messageKey: 'services.whatsapp.heroMessage',
  },
  personalTraining: {
    id: 'personalTraining',
    labelKey: 'services.whatsapp.personalTrainingLabel',
    messageKey: 'services.whatsapp.personalTrainingMessage',
  },
  online: {
    id: 'online',
    labelKey: 'services.whatsapp.onlineLabel',
    messageKey: 'services.whatsapp.onlineMessage',
  },
  nutrition: {
    id: 'nutrition',
    labelKey: 'services.whatsapp.nutritionLabel',
    messageKey: 'services.whatsapp.nutritionMessage',
  },
  transformation: {
    id: 'transformation',
    labelKey: 'services.whatsapp.transformationLabel',
    messageKey: 'services.whatsapp.transformationMessage',
  },
  onlineFormat: {
    id: 'onlineFormat',
    labelKey: 'services.whatsapp.onlineFormatLabel',
    messageKey: 'services.whatsapp.onlineFormatMessage',
  },
  offlineFormat: {
    id: 'offlineFormat',
    labelKey: 'services.whatsapp.offlineFormatLabel',
    messageKey: 'services.whatsapp.offlineFormatMessage',
  },
  final: {
    id: 'final',
    labelKey: 'services.whatsapp.finalLabel',
    messageKey: 'services.whatsapp.finalMessage',
  },
} as const satisfies Record<string, ServiceWhatsAppAction>
