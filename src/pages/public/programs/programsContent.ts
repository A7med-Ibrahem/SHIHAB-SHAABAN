import { programsImages } from '@/config/imageAssets'
import type { MediaAsset } from '@/types/media'

export type ProgramIconKey = 'dumbbell' | 'laptop' | 'transformation' | 'nutrition'

export type ProgramId =
  | 'personalTraining'
  | 'onlineCoaching'
  | 'fitnessTransformation'
  | 'nutritionGuidance'

export interface ProgramCategory {
  readonly id: ProgramId
  readonly icon: ProgramIconKey
  readonly titleKey: string
  readonly summaryKey: string
  readonly detailDescriptionKey: string
  readonly focusKeys: readonly string[]
  readonly audienceKey: string
  readonly image: MediaAsset
}

export interface ProgramProcessStep {
  readonly id: string
  readonly number: string
  readonly titleKey: string
  readonly descriptionKey: string
}

export interface ProgramBenefit {
  readonly id: string
  readonly titleKey: string
  readonly descriptionKey: string
}

export interface ProgramWhatsAppAction {
  readonly id: string
  readonly labelKey: string
  readonly messageKey: string
}

/** Stable anchor used by the category cards to jump to a program detail block. */
export function programDetailId(id: ProgramId): string {
  return `program-detail-${id}`
}

export const programsSectionIds = {
  heroTitle: 'programs-hero-title',
  categoriesTitle: 'programs-categories-title',
  detailsTitle: 'programs-details-title',
  processTitle: 'programs-process-title',
  benefitsTitle: 'programs-benefits-title',
  ctaTitle: 'programs-cta-title',
} as const

export const programCategories: readonly ProgramCategory[] = [
  {
    id: 'personalTraining',
    icon: 'dumbbell',
    titleKey: 'programs.categories.items.personalTraining.title',
    summaryKey: 'programs.categories.items.personalTraining.summary',
    detailDescriptionKey: 'programs.details.items.personalTraining.description',
    focusKeys: [
      'programs.details.items.personalTraining.focus.plan',
      'programs.details.items.personalTraining.focus.form',
      'programs.details.items.personalTraining.focus.progress',
      'programs.details.items.personalTraining.focus.consistency',
    ],
    audienceKey: 'programs.details.items.personalTraining.audience',
    image: programsImages.personalTraining,
  },
  {
    id: 'onlineCoaching',
    icon: 'laptop',
    titleKey: 'programs.categories.items.onlineCoaching.title',
    summaryKey: 'programs.categories.items.onlineCoaching.summary',
    detailDescriptionKey: 'programs.details.items.onlineCoaching.description',
    focusKeys: [
      'programs.details.items.onlineCoaching.focus.plan',
      'programs.details.items.onlineCoaching.focus.remote',
      'programs.details.items.onlineCoaching.focus.review',
      'programs.details.items.onlineCoaching.focus.communication',
    ],
    audienceKey: 'programs.details.items.onlineCoaching.audience',
    image: programsImages.onlineCoaching,
  },
  {
    id: 'fitnessTransformation',
    icon: 'transformation',
    titleKey: 'programs.categories.items.fitnessTransformation.title',
    summaryKey: 'programs.categories.items.fitnessTransformation.summary',
    detailDescriptionKey: 'programs.details.items.fitnessTransformation.description',
    focusKeys: [
      'programs.details.items.fitnessTransformation.focus.baseline',
      'programs.details.items.fitnessTransformation.focus.structure',
      'programs.details.items.fitnessTransformation.focus.habits',
      'programs.details.items.fitnessTransformation.focus.review',
    ],
    audienceKey: 'programs.details.items.fitnessTransformation.audience',
    image: programsImages.fitnessTransformation,
  },
  {
    id: 'nutritionGuidance',
    icon: 'nutrition',
    titleKey: 'programs.categories.items.nutritionGuidance.title',
    summaryKey: 'programs.categories.items.nutritionGuidance.summary',
    detailDescriptionKey: 'programs.details.items.nutritionGuidance.description',
    focusKeys: [
      'programs.details.items.nutritionGuidance.focus.habits',
      'programs.details.items.nutritionGuidance.focus.structure',
      'programs.details.items.nutritionGuidance.focus.training',
      'programs.details.items.nutritionGuidance.focus.guidance',
    ],
    audienceKey: 'programs.details.items.nutritionGuidance.audience',
    image: programsImages.nutritionGuidance,
  },
]

export const programProcessSteps: readonly ProgramProcessStep[] = [
  {
    id: 'conversation',
    number: '01',
    titleKey: 'programs.process.steps.conversation.title',
    descriptionKey: 'programs.process.steps.conversation.description',
  },
  {
    id: 'direction',
    number: '02',
    titleKey: 'programs.process.steps.direction.title',
    descriptionKey: 'programs.process.steps.direction.description',
  },
  {
    id: 'build',
    number: '03',
    titleKey: 'programs.process.steps.build.title',
    descriptionKey: 'programs.process.steps.build.description',
  },
  {
    id: 'review',
    number: '04',
    titleKey: 'programs.process.steps.review.title',
    descriptionKey: 'programs.process.steps.review.description',
  },
]

export const programBenefits: readonly ProgramBenefit[] = [
  {
    id: 'clarity',
    titleKey: 'programs.benefits.items.clarity.title',
    descriptionKey: 'programs.benefits.items.clarity.description',
  },
  {
    id: 'structure',
    titleKey: 'programs.benefits.items.structure.title',
    descriptionKey: 'programs.benefits.items.structure.description',
  },
  {
    id: 'accountability',
    titleKey: 'programs.benefits.items.accountability.title',
    descriptionKey: 'programs.benefits.items.accountability.description',
  },
  {
    id: 'adaptation',
    titleKey: 'programs.benefits.items.adaptation.title',
    descriptionKey: 'programs.benefits.items.adaptation.description',
  },
  {
    id: 'longTerm',
    titleKey: 'programs.benefits.items.longTerm.title',
    descriptionKey: 'programs.benefits.items.longTerm.description',
  },
]

export const programsWhatsAppActions = {
  hero: {
    id: 'hero',
    labelKey: 'programs.whatsapp.heroLabel',
    messageKey: 'programs.whatsapp.heroMessage',
  },
  program: {
    id: 'program',
    labelKey: 'programs.whatsapp.programLabel',
    messageKey: 'programs.whatsapp.programMessage',
  },
  final: {
    id: 'final',
    labelKey: 'programs.whatsapp.finalLabel',
    messageKey: 'programs.whatsapp.finalMessage',
  },
} as const satisfies Record<string, ProgramWhatsAppAction>
