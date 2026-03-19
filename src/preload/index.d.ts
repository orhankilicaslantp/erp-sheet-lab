import { ElectronAPI } from '@electron-toolkit/preload'
import type { Product, Measurement, ScaleReading, ScaleStatus } from '../shared/types'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      scale: {
        onWeight: (callback: (data: ScaleReading) => void) => () => void
        onStatus: (callback: (data: ScaleStatus) => void) => () => void
        startMock: () => Promise<{ success: boolean }>
        stopMock: () => Promise<{ success: boolean }>
      }
      products: {
        list: () => Promise<Product[]>
        create: (data: Omit<Product, 'id'>) => Promise<Product>
        update: (id: string, data: Partial<Product>) => Promise<Product>
        delete: (id: string) => Promise<{ success: boolean }>
      }
      measurements: {
        save: (
          data: Omit<Measurement, 'id' | 'createdAt'>
        ) => Promise<Measurement>
        list: (filters?: {
          productId?: string
          lineId?: number
          dateFrom?: string
          dateTo?: string
        }) => Promise<Measurement[]>
      }
      reports: {
        export: (measurements: Measurement[]) => Promise<{ csv: string }>
      }
    }
  }
}
