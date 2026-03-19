import { useMemo } from 'react'
import { calculate } from '../utils/calculations'
import type { CalculationResult, Product } from '../types'

export function useCalculation(
  sampleWeightGr: number | null,
  sampleAreaCm2: number,
  product: Product | null
): CalculationResult | null {
  return useMemo(() => {
    if (sampleWeightGr === null || !product || sampleWeightGr <= 0 || sampleAreaCm2 <= 0)
      return null
    return calculate(sampleWeightGr, sampleAreaCm2, product)
  }, [sampleWeightGr, sampleAreaCm2, product])
}
