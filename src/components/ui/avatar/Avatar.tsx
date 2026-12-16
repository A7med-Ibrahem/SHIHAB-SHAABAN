import { useState } from 'react'
import { cx } from '../shared/cx'

export type AvatarSize = 'sm' | 'md' | 'lg'

export interface AvatarProps {
  readonly src?: string
  readonly alt: string
  /** Used to derive fallback initials when the image is absent or fails. */
  readonly name?: string
  readonly size?: AvatarSize
  readonly className?: string
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'size-8 text-caption',
  md: 'size-10 text-label',
  lg: 'size-14 text-body',
}

function getInitials(name: string | undefined): string {
  if (!name?.trim()) return '?'

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

/** No real photos are bundled; the fallback is derived from the supplied name. */
export function Avatar(props: AvatarProps) {
  // Remount on src change so a previous image error never leaks into a new image.
  return <AvatarContent key={props.src ?? 'no-src'} {...props} />
}

function AvatarContent({ src, alt, name, size = 'md', className }: AvatarProps) {
  const [hasError, setHasError] = useState(false)
  const showImage = Boolean(src) && !hasError
  const sharedClasses = cx(
    'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-border-strong bg-brand-surface-elevated font-semibold text-brand-text',
    sizeClasses[size],
    className,
  )

  if (showImage) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setHasError(true)}
        className={cx(sharedClasses, 'object-cover')}
      />
    )
  }

  const fallbackProps = alt
    ? { role: 'img' as const, 'aria-label': alt }
    : { 'aria-hidden': true as const }

  return (
    <span {...fallbackProps} className={sharedClasses}>
      {getInitials(name)}
    </span>
  )
}
