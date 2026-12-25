import { lazy, Suspense, type ReactElement } from 'react'
import { RouteFallback } from '@/components/common/RouteFallback'

type PageComponent = () => ReactElement

/**
 * Wraps a named-export page module in React.lazy with an accessible Suspense
 * fallback so each route loads in its own chunk on navigation or deep link.
 */
export function lazyPage(
  loader: () => Promise<Record<string, PageComponent>>,
  exportName: string,
): ReactElement {
  const Component = lazy(async () => {
    const mod = await loader()
    const Page = mod[exportName]
    if (!Page) throw new Error(`Missing page export: ${exportName}`)
    return { default: Page }
  })
  return (
    <Suspense fallback={<RouteFallback />}>
      <Component />
    </Suspense>
  )
}
