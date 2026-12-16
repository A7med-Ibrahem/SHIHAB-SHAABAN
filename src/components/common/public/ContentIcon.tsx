import { Apple, Dumbbell, Laptop, TrendingUp } from 'lucide-react'

export type ContentIconKey = 'dumbbell' | 'laptop' | 'nutrition' | 'transformation'

const icons = {
  dumbbell: Dumbbell,
  laptop: Laptop,
  nutrition: Apple,
  transformation: TrendingUp,
} as const

/** Icon set shared by services, programs, and pricing content models. */
export function ContentIcon({
  name,
  className = 'size-5',
}: {
  readonly name: ContentIconKey
  readonly className?: string
}) {
  const Icon = icons[name]
  return <Icon aria-hidden="true" className={className} />
}
