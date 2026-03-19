export type LineId = 1 | 2 | 3

export interface Product {
  id: string
  name: string
  code: string
  lineId: LineId
  bladeAreaCm2: number
  targetWeightGr: number
  tolerancePct: number
}

export interface ScaleReading {
  weightGr: number
  stable: boolean
  timestamp: string
}

export interface ScaleStatus {
  connected: boolean
  port: string | null
}

export type MeasurementStatus = 'OK' | 'WARNING' | 'ERROR'

export interface Measurement {
  id: string
  productId: string
  sampleAreaCm2: number
  sampleWeightGr: number
  weightPerCm2: number
  predictedWeightGr: number
  deviationPct: number
  status: MeasurementStatus
  lineId: LineId
  operatorNote?: string
  createdAt: string
}

export interface CalculationResult {
  weightPerCm2: number
  predictedWeightGr: number
  deviationPct: number
  status: MeasurementStatus
}
