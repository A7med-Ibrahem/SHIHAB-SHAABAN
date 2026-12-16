/** Shared media contracts for public pages that reserve space for real photography. */

export type MediaAspect = 'portrait' | 'story' | 'landscape' | 'square' | 'wide'

/** Decorative placeholder language. Each asset chooses one so pages do not repeat the same composition. */
export type MediaArtwork = 'lines' | 'rings' | 'grid' | 'frame' | 'diagonal'

/**
 * A reserved image slot.
 *
 * `src` stays `null` until an official photograph exists in `public/images/...`.
 * Setting `src` to a real public path is the only change required to activate
 * the image; the frame, aspect ratio, and placeholder fallback stay the same.
 */
export interface MediaAsset {
  readonly id: string
  /** Final public path reserved for the official photograph. */
  readonly publicPath: string
  /** Active source. Stays `null` until the photograph exists at `publicPath`. */
  readonly src: string | null
  readonly altKey: string
  readonly labelKey: string
  readonly noteKey: string
  readonly aspect: MediaAspect
  readonly artwork: MediaArtwork
  readonly objectPosition?: string
}
