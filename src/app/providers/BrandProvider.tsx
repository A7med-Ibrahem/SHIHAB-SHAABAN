import type { PropsWithChildren } from 'react'
import { brand } from '@/config/brand'
import { BrandContext } from './BrandContext'

export function BrandProvider({ children }: PropsWithChildren) {
  return <BrandContext.Provider value={brand}>{children}</BrandContext.Provider>
}
