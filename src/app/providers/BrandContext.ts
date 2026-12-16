import { createContext } from 'react'
import type { BrandConfig } from '@/types/brand'

export const BrandContext = createContext<BrandConfig | null>(null)
