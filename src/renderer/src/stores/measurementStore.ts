import { create } from 'zustand'
import type { Measurement } from '../types'

interface MeasurementStore {
  measurements: Measurement[]
  loading: boolean
  setMeasurements: (measurements: Measurement[]) => void
  addMeasurement: (measurement: Measurement) => void
  setLoading: (loading: boolean) => void
}

export const useMeasurementStore = create<MeasurementStore>((set) => ({
  measurements: [],
  loading: false,
  setMeasurements: (measurements) => set({ measurements }),
  addMeasurement: (measurement) =>
    set((state) => ({ measurements: [measurement, ...state.measurements] })),
  setLoading: (loading) => set({ loading })
}))
