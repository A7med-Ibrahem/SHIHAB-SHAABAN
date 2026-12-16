import {
  ArrowUp,
  CalendarRange,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Crosshair,
  Gauge,
  Globe,
  ListChecks,
  Map,
  MapPin,
  MessagesSquare,
  Repeat2,
  Sprout,
  Target,
  TrendingUp,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import type { AboutIconKey } from './aboutContent.types'

const icons = {
  individual: UserRound,
  consistency: Repeat2,
  structure: ListChecks,
  lifestyle: Sprout,
  understand: Compass,
  build: ClipboardList,
  follow: TrendingUp,
  improve: ArrowUp,
  goals: Target,
  experience: Gauge,
  routines: CalendarRange,
  online: Globe,
  offline: MapPin,
  attention: Crosshair,
  clarity: CheckCircle2,
  accountability: MessagesSquare,
  guidance: Map,
  longTerm: Clock,
} satisfies Record<AboutIconKey, LucideIcon>

interface AboutIconProps {
  readonly name: AboutIconKey
  readonly className?: string
}

/** Decorative icon lookup for the About page. Always hidden from assistive tech. */
export function AboutIcon({ name, className = 'size-5' }: AboutIconProps) {
  const Icon = icons[name]

  return <Icon aria-hidden="true" className={className} />
}
