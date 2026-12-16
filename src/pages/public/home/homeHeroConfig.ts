/**
 * Homepage hero configuration.
 *
 * - HERO_IMAGE_SRC: coach portrait used in the homepage hero.
 * - HERO_IMAGE_ALT: accessible alt text for the portrait.
 * - HERO_VIDEO_URL: set to the real coaching video URL when available.
 * - homeHeroStats: add verified numbers only (leave empty to hide the stats column).
 */

export const HERO_IMAGE_SRC = '/images/coach/shihab-hero.png'
export const HERO_IMAGE_ALT = 'Shihab Shaaban, personal trainer and fitness coach'

export const HERO_VIDEO_URL = ''

export interface HeroStat {
  readonly value: string
  readonly label: string
}

/**
 * Real hero statistics. Add verified numbers only.
 * Example:
 *   { value: '500+', label: 'Clients coached' }
 *   { value: '10+',  label: 'Years experience' }
 */
export const homeHeroStats: readonly HeroStat[] = []
