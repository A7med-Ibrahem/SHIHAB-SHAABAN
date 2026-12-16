import { useContext } from 'react'
import { BrandContext } from '@/app/providers/BrandContext'
import type { BrandConfig } from '@/types/brand'

export function useBrand(): BrandConfig {
  const value = useContext(BrandContext)
  if (!value) {
    throw new Error('useBrand must be used within a BrandProvider')
  }
  return value
}
