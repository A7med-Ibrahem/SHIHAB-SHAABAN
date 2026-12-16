import { Route } from 'react-router-dom'
import { RoutePlaceholder } from '@/components/common/RoutePlaceholder'

interface PlaceholderRouteOptions {
  readonly key: string
  readonly path: string
  readonly titleKey: string
}

/** Creates a single translated placeholder route element. */
export function placeholderRoute({ key, path, titleKey }: PlaceholderRouteOptions) {
  return <Route key={key} path={path} element={<RoutePlaceholder titleKey={titleKey} />} />
}
