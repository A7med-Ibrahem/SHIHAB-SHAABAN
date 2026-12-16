export type AboutIconKey =
  | 'individual'
  | 'consistency'
  | 'structure'
  | 'lifestyle'
  | 'understand'
  | 'build'
  | 'follow'
  | 'improve'
  | 'goals'
  | 'experience'
  | 'routines'
  | 'online'
  | 'offline'
  | 'attention'
  | 'clarity'
  | 'accountability'
  | 'guidance'
  | 'longTerm'

export interface AboutTextEntry {
  readonly id: string
  readonly titleKey: string
  readonly descriptionKey: string
  readonly icon?: AboutIconKey
}

export interface AboutNumberedEntry extends AboutTextEntry {
  readonly number: string
}

export interface AboutImageReservation {
  readonly id: string
  readonly variant: 'hero' | 'story' | 'philosophy' | 'online' | 'offline'
  readonly aspect: 'portrait' | 'story' | 'landscape'
  readonly assetPath: string
  readonly labelKey: string
  readonly noteKey: string
  readonly objectPosition: string
}

export interface AboutFormatEntry {
  readonly id: 'online' | 'offline'
  readonly titleKey: string
  readonly descriptionKey: string
  readonly pointKeys: readonly string[]
  readonly whatsappActionId: 'online' | 'offline'
  readonly icon: AboutIconKey
  readonly image: AboutImageReservation
}

export interface AboutWhatsAppAction {
  readonly id: string
  readonly labelKey: string
  readonly messageKey: string
}
