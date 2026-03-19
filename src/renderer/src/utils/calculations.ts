import type { CalculationResult, MeasurementStatus, Product } from '../types'

export function calculateWeightPerCm2(sampleWeightGr: number, sampleAreaCm2: number): number {
  if (sampleAreaCm2 <= 0) return 0
  return sampleWeightGr / sampleAreaCm2
}

export function calculatePredictedWeight(weightPerCm2: number, bladeAreaCm2: number): number {
  return weightPerCm2 * bladeAreaCm2
}

export function calculateDeviation(predictedWeightGr: number, targetWeightGr: number): number {
  if (targetWeightGr <= 0) return 0
  return ((predictedWeightGr - targetWeightGr) / targetWeightGr) * 100
}

export function determineStatus(deviationPct: number, tolerancePct: number): MeasurementStatus {
  const abs = Math.abs(deviationPct)
  if (abs <= tolerancePct) return 'OK'
  if (abs <= tolerancePct * 2) return 'WARNING'
  return 'ERROR'
}

export function calculate(
  sampleWeightGr: number,
  sampleAreaCm2: number,
  product: Product
): CalculationResult {
  const weightPerCm2 = calculateWeightPerCm2(sampleWeightGr, sampleAreaCm2)
  const predictedWeightGr = calculatePredictedWeight(weightPerCm2, product.bladeAreaCm2)
  const deviationPct = calculateDeviation(predictedWeightGr, product.targetWeightGr)
  const status = determineStatus(deviationPct, product.tolerancePct)
  return { weightPerCm2, predictedWeightGr, deviationPct, status }
}

export function fmtWeight(value: number, decimals = 2): string {
  return value.toFixed(decimals)
}

export function fmtDeviation(value: number): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

export function statusColor(status: MeasurementStatus): string {
  switch (status) {
    case 'OK':
      return 'text-emerald-400'
    case 'WARNING':
      return 'text-amber-400'
    case 'ERROR':
      return 'text-red-400'
  }
}

export function statusRingColor(status: MeasurementStatus): string {
  switch (status) {
    case 'OK':
      return 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20'
    case 'WARNING':
      return 'bg-amber-400/10 text-amber-400 border-amber-400/20'
    case 'ERROR':
      return 'bg-red-400/10 text-red-400 border-red-400/20'
  }
}

export function statusLabel(status: MeasurementStatus): string {
  switch (status) {
    case 'OK':
      return 'UYGUN'
    case 'WARNING':
      return 'UYARI'
    case 'ERROR':
      return 'HATA'
  }
}

export function lineLabel(lineId: number): string {
  return `Hat ${lineId}`
}
