import type { MediaAsset } from '@/types/media'

/**
 * Centralized image registry for public pages.
 *
 * Every `publicPath` below is the final location of a future official
 * photograph. `src` intentionally stays `null` until the file is supplied, so
 * the application never issues a request for a missing asset. When a photograph
 * is ready, place it at `publicPath` and set `src` to that value; no page or
 * component needs to change.
 */

const servicesHero: MediaAsset = {
  id: 'services-hero',
  publicPath: '/images/services/hero.jpg',
  src: null,
  altKey: 'services.media.hero.alt',
  labelKey: 'services.media.hero.label',
  noteKey: 'services.media.hero.note',
  aspect: 'portrait',
  artwork: 'lines',
  objectPosition: 'object-top',
}

const servicesPersonalTraining: MediaAsset = {
  id: 'services-personal-training',
  publicPath: '/images/services/personal-training.jpg',
  src: null,
  altKey: 'services.media.personalTraining.alt',
  labelKey: 'services.media.personalTraining.label',
  noteKey: 'services.media.personalTraining.note',
  aspect: 'landscape',
  artwork: 'diagonal',
  objectPosition: 'object-center',
}

const servicesOnlineCoaching: MediaAsset = {
  id: 'services-online-coaching',
  publicPath: '/images/services/online-coaching.jpg',
  src: null,
  altKey: 'services.media.onlineCoaching.alt',
  labelKey: 'services.media.onlineCoaching.label',
  noteKey: 'services.media.onlineCoaching.note',
  aspect: 'landscape',
  artwork: 'rings',
  objectPosition: 'object-center',
}

const servicesNutritionGuidance: MediaAsset = {
  id: 'services-nutrition-guidance',
  publicPath: '/images/services/nutrition-guidance.jpg',
  src: null,
  altKey: 'services.media.nutritionGuidance.alt',
  labelKey: 'services.media.nutritionGuidance.label',
  noteKey: 'services.media.nutritionGuidance.note',
  aspect: 'landscape',
  artwork: 'grid',
  objectPosition: 'object-center',
}

const servicesTransformationPrograms: MediaAsset = {
  id: 'services-transformation-programs',
  publicPath: '/images/services/transformation-programs.jpg',
  src: null,
  altKey: 'services.media.transformationPrograms.alt',
  labelKey: 'services.media.transformationPrograms.label',
  noteKey: 'services.media.transformationPrograms.note',
  aspect: 'landscape',
  artwork: 'frame',
  objectPosition: 'object-center',
}

const programsHero: MediaAsset = {
  id: 'programs-hero',
  publicPath: '/images/programs/hero.jpg',
  src: null,
  altKey: 'programs.media.hero.alt',
  labelKey: 'programs.media.hero.label',
  noteKey: 'programs.media.hero.note',
  aspect: 'portrait',
  artwork: 'frame',
  objectPosition: 'object-top',
}

const programsPersonalTraining: MediaAsset = {
  id: 'programs-personal-training',
  publicPath: '/images/programs/personal-training.jpg',
  src: null,
  altKey: 'programs.media.personalTraining.alt',
  labelKey: 'programs.media.personalTraining.label',
  noteKey: 'programs.media.personalTraining.note',
  aspect: 'landscape',
  artwork: 'diagonal',
  objectPosition: 'object-center',
}

const programsOnlineCoaching: MediaAsset = {
  id: 'programs-online-coaching',
  publicPath: '/images/programs/online-coaching.jpg',
  src: null,
  altKey: 'programs.media.onlineCoaching.alt',
  labelKey: 'programs.media.onlineCoaching.label',
  noteKey: 'programs.media.onlineCoaching.note',
  aspect: 'landscape',
  artwork: 'rings',
  objectPosition: 'object-center',
}

const programsFitnessTransformation: MediaAsset = {
  id: 'programs-fitness-transformation',
  publicPath: '/images/programs/fitness-transformation.jpg',
  src: null,
  altKey: 'programs.media.fitnessTransformation.alt',
  labelKey: 'programs.media.fitnessTransformation.label',
  noteKey: 'programs.media.fitnessTransformation.note',
  aspect: 'landscape',
  artwork: 'lines',
  objectPosition: 'object-center',
}

const programsNutritionGuidance: MediaAsset = {
  id: 'programs-nutrition-guidance',
  publicPath: '/images/programs/nutrition-guidance.jpg',
  src: null,
  altKey: 'programs.media.nutritionGuidance.alt',
  labelKey: 'programs.media.nutritionGuidance.label',
  noteKey: 'programs.media.nutritionGuidance.note',
  aspect: 'landscape',
  artwork: 'grid',
  objectPosition: 'object-center',
}

export const servicesImages = {
  hero: servicesHero,
  personalTraining: servicesPersonalTraining,
  onlineCoaching: servicesOnlineCoaching,
  nutritionGuidance: servicesNutritionGuidance,
  transformationPrograms: servicesTransformationPrograms,
} as const satisfies Record<string, MediaAsset>

export const programsImages = {
  hero: programsHero,
  personalTraining: programsPersonalTraining,
  onlineCoaching: programsOnlineCoaching,
  fitnessTransformation: programsFitnessTransformation,
  nutritionGuidance: programsNutritionGuidance,
} as const satisfies Record<string, MediaAsset>

export const imageAssets = {
  services: servicesImages,
  programs: programsImages,
} as const
