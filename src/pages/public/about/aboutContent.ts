import type {
  AboutFormatEntry,
  AboutImageReservation,
  AboutNumberedEntry,
  AboutTextEntry,
  AboutWhatsAppAction,
} from './aboutContent.types'

/**
 * TEMPORARY EDITORIAL COPY.
 *
 * The About page intentionally uses editorial copy until Shihab supplies a
 * verified biography, credentials, and service details. All user-facing copy
 * lives under public.about in the locale files. Replace those strings when
 * verified information is available; the component structure stays the same.
 *
 * Deliberately not represented as facts anywhere on the page:
 * - years of experience
 * - certifications, education, or previous employers
 * - competition history or personal achievements
 * - gym names, locations, schedules, prices, availability, or session lengths
 * - client counts, ratings, testimonials, transformations, or outcomes
 */

export const aboutSectionIds = {
  heroTitle: 'about-hero-title',
  story: 'about-story',
  storyTitle: 'about-story-title',
  philosophyTitle: 'about-philosophy-title',
  approachTitle: 'about-approach-title',
  formatsTitle: 'about-formats-title',
  everyoneTitle: 'about-everyone-title',
  whyTitle: 'about-why-title',
  ctaTitle: 'about-cta-title',
} as const

export const philosophyPrinciples: readonly AboutTextEntry[] = [
  {
    id: 'individual',
    icon: 'individual',
    titleKey: 'about.philosophy.principles.individual.title',
    descriptionKey: 'about.philosophy.principles.individual.description',
  },
  {
    id: 'consistency',
    icon: 'consistency',
    titleKey: 'about.philosophy.principles.consistency.title',
    descriptionKey: 'about.philosophy.principles.consistency.description',
  },
  {
    id: 'structure',
    icon: 'structure',
    titleKey: 'about.philosophy.principles.structure.title',
    descriptionKey: 'about.philosophy.principles.structure.description',
  },
  {
    id: 'lifestyle',
    icon: 'lifestyle',
    titleKey: 'about.philosophy.principles.lifestyle.title',
    descriptionKey: 'about.philosophy.principles.lifestyle.description',
  },
]

export const coachingSteps: readonly AboutNumberedEntry[] = [
  {
    id: 'understand',
    number: '01',
    icon: 'understand',
    titleKey: 'about.approach.steps.understand.title',
    descriptionKey: 'about.approach.steps.understand.description',
  },
  {
    id: 'build',
    number: '02',
    icon: 'build',
    titleKey: 'about.approach.steps.build.title',
    descriptionKey: 'about.approach.steps.build.description',
  },
  {
    id: 'follow',
    number: '03',
    icon: 'follow',
    titleKey: 'about.approach.steps.follow.title',
    descriptionKey: 'about.approach.steps.follow.description',
  },
  {
    id: 'improve',
    number: '04',
    icon: 'improve',
    titleKey: 'about.approach.steps.improve.title',
    descriptionKey: 'about.approach.steps.improve.description',
  },
]

/**
 * Reserved media contract. These paths are intentionally not rendered as image
 * sources until the official photographs exist. When they arrive, replace only
 * the inner composition of AboutImagePlaceholder with an <img> that fills the
 * existing figure and uses the documented object-position.
 */
export const imageReservations = {
  hero: {
    id: 'about-hero',
    variant: 'hero',
    aspect: 'portrait',
    assetPath: '/images/coach/about-hero.jpg',
    labelKey: 'about.hero.mediaLabel',
    noteKey: 'about.hero.mediaNote',
    objectPosition: 'object-top',
  },
  story: {
    id: 'about-story',
    variant: 'story',
    aspect: 'story',
    assetPath: '/images/coach/about-story.jpg',
    labelKey: 'about.story.mediaLabel',
    noteKey: 'about.story.mediaNote',
    objectPosition: 'object-top',
  },
  philosophy: {
    id: 'about-philosophy',
    variant: 'philosophy',
    aspect: 'landscape',
    assetPath: '/images/coach/about-philosophy.jpg',
    labelKey: 'about.philosophy.mediaLabel',
    noteKey: 'about.philosophy.mediaNote',
    objectPosition: 'object-center',
  },
  online: {
    id: 'about-online',
    variant: 'online',
    aspect: 'landscape',
    assetPath: '/images/coach/about-online.jpg',
    labelKey: 'about.formats.online.mediaLabel',
    noteKey: 'about.formats.online.mediaNote',
    objectPosition: 'object-center',
  },
  offline: {
    id: 'about-offline',
    variant: 'offline',
    aspect: 'landscape',
    assetPath: '/images/coach/about-offline.jpg',
    labelKey: 'about.formats.offline.mediaLabel',
    noteKey: 'about.formats.offline.mediaNote',
    objectPosition: 'object-center',
  },
} as const satisfies Record<string, AboutImageReservation>

export const trainingFormats: readonly AboutFormatEntry[] = [
  {
    id: 'online',
    icon: 'online',
    titleKey: 'about.formats.online.title',
    descriptionKey: 'about.formats.online.description',
    pointKeys: [
      'about.formats.online.points.plan',
      'about.formats.online.points.guidance',
      'about.formats.online.points.progress',
    ],
    whatsappActionId: 'online',
    image: imageReservations.online,
  },
  {
    id: 'offline',
    icon: 'offline',
    titleKey: 'about.formats.offline.title',
    descriptionKey: 'about.formats.offline.description',
    pointKeys: [
      'about.formats.offline.points.direct',
      'about.formats.offline.points.form',
      'about.formats.offline.points.plan',
    ],
    whatsappActionId: 'offline',
    image: imageReservations.offline,
  },
]

export const everyonePoints: readonly AboutTextEntry[] = [
  {
    id: 'goals',
    icon: 'goals',
    titleKey: 'about.everyone.points.goals.title',
    descriptionKey: 'about.everyone.points.goals.description',
  },
  {
    id: 'experience',
    icon: 'experience',
    titleKey: 'about.everyone.points.experience.title',
    descriptionKey: 'about.everyone.points.experience.description',
  },
  {
    id: 'routines',
    icon: 'routines',
    titleKey: 'about.everyone.points.routines.title',
    descriptionKey: 'about.everyone.points.routines.description',
  },
]

export const whyShihabValues: readonly AboutTextEntry[] = [
  {
    id: 'attention',
    icon: 'attention',
    titleKey: 'about.why.values.attention.title',
    descriptionKey: 'about.why.values.attention.description',
  },
  {
    id: 'clarity',
    icon: 'clarity',
    titleKey: 'about.why.values.clarity.title',
    descriptionKey: 'about.why.values.clarity.description',
  },
  {
    id: 'accountability',
    icon: 'accountability',
    titleKey: 'about.why.values.accountability.title',
    descriptionKey: 'about.why.values.accountability.description',
  },
  {
    id: 'guidance',
    icon: 'guidance',
    titleKey: 'about.why.values.guidance.title',
    descriptionKey: 'about.why.values.guidance.description',
  },
  {
    id: 'longTerm',
    icon: 'longTerm',
    titleKey: 'about.why.values.longTerm.title',
    descriptionKey: 'about.why.values.longTerm.description',
  },
]

export const aboutWhatsAppActions = {
  hero: {
    id: 'hero',
    labelKey: 'about.whatsapp.heroLabel',
    messageKey: 'about.whatsapp.heroMessage',
  },
  online: {
    id: 'online',
    labelKey: 'about.whatsapp.onlineLabel',
    messageKey: 'about.whatsapp.onlineMessage',
  },
  offline: {
    id: 'offline',
    labelKey: 'about.whatsapp.offlineLabel',
    messageKey: 'about.whatsapp.offlineMessage',
  },
  final: {
    id: 'final',
    labelKey: 'about.whatsapp.finalLabel',
    messageKey: 'about.whatsapp.finalMessage',
  },
} as const satisfies Record<string, AboutWhatsAppAction>
