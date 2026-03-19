import { create } from 'zustand'
import type { ScaleReading, ScaleStatus } from '../types'

interface ScaleStore {
  reading: ScaleReading | null
  status: ScaleStatus
  setReading: (reading: ScaleReading) => void
  setStatus: (status: ScaleStatus) => void
}

export const useScaleStore = create<ScaleStore>((set) => ({
  reading: null,
  status: { connected: false, port: null },
  setReading: (reading) => set({ reading }),
  setStatus: (status) => set({ status })
}))
