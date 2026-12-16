import { cx } from '../shared/cx'

export type SkeletonShape = 'text' | 'rectangle' | 'circle'

export interface SkeletonProps {
  readonly shape?: SkeletonShape
  readonly className?: string
}

const shapeClasses: Record<SkeletonShape, string> = {
  text: 'h-4 w-full rounded-sm',
  rectangle: 'h-24 w-full rounded-md',
  circle: 'size-12 rounded-full',
}

/** Decorative loading placeholder; animation is disabled under reduced motion. */
export function Skeleton({ shape = 'text', className }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'block animate-pulse bg-brand-surface-muted motion-reduce:animate-none',
        shapeClasses[shape],
        className,
      )}
    />
  )
}
