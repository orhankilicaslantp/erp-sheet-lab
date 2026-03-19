import { ipcMain } from 'electron'
import type { Measurement } from '../../shared/types'

// Backend developer: Ölçümleri kalıcı bir veritabanına (SQLite önerilir) kaydedin.
// Şu an bellekte demo veri tutulmaktadır.

function randomDate(daysAgo: number): string {
  const d = new Date()
  d.setDate(d.getDate() - Math.floor(Math.random() * daysAgo))
  d.setHours(Math.floor(Math.random() * 8) + 7)
  d.setMinutes(Math.floor(Math.random() * 60))
  return d.toISOString()
}

const mockMeasurements: Measurement[] = [
  { id: 'm1', productId: '1', sampleAreaCm2: 100, sampleWeightGr: 4.28, weightPerCm2: 0.0428, predictedWeightGr: 10.52, deviationPct: 0.19, status: 'OK', lineId: 1, createdAt: randomDate(7) },
  { id: 'm2', productId: '1', sampleAreaCm2: 100, sampleWeightGr: 4.51, weightPerCm2: 0.0451, predictedWeightGr: 11.08, deviationPct: 5.52, status: 'WARNING', lineId: 1, operatorNote: 'Levha kalınlığı ayarlandı', createdAt: randomDate(6) },
  { id: 'm3', productId: '2', sampleAreaCm2: 100, sampleWeightGr: 4.26, weightPerCm2: 0.0426, predictedWeightGr: 16.19, deviationPct: -0.06, status: 'OK', lineId: 1, createdAt: randomDate(6) },
  { id: 'm4', productId: '3', sampleAreaCm2: 100, sampleWeightGr: 4.22, weightPerCm2: 0.0422, predictedWeightGr: 21.97, deviationPct: -0.14, status: 'OK', lineId: 2, createdAt: randomDate(5) },
  { id: 'm5', productId: '3', sampleAreaCm2: 100, sampleWeightGr: 4.75, weightPerCm2: 0.0475, predictedWeightGr: 24.73, deviationPct: 12.41, status: 'ERROR', lineId: 2, operatorNote: 'Hata - ayar yapıldı', createdAt: randomDate(5) },
  { id: 'm6', productId: '4', sampleAreaCm2: 100, sampleWeightGr: 4.30, weightPerCm2: 0.0430, predictedWeightGr: 18.49, deviationPct: -0.05, status: 'OK', lineId: 2, createdAt: randomDate(4) },
  { id: 'm7', productId: '5', sampleAreaCm2: 100, sampleWeightGr: 4.22, weightPerCm2: 0.0422, predictedWeightGr: 25.76, deviationPct: -0.15, status: 'OK', lineId: 3, createdAt: randomDate(4) },
  { id: 'm8', productId: '1', sampleAreaCm2: 100, sampleWeightGr: 4.27, weightPerCm2: 0.0427, predictedWeightGr: 10.49, deviationPct: -0.10, status: 'OK', lineId: 1, createdAt: randomDate(3) },
  { id: 'm9', productId: '6', sampleAreaCm2: 100, sampleWeightGr: 4.20, weightPerCm2: 0.0420, predictedWeightGr: 6.40, deviationPct: 0.00, status: 'OK', lineId: 3, createdAt: randomDate(3) },
  { id: 'm10', productId: '2', sampleAreaCm2: 100, sampleWeightGr: 4.35, weightPerCm2: 0.0435, predictedWeightGr: 16.54, deviationPct: 2.10, status: 'OK', lineId: 1, createdAt: randomDate(2) },
  { id: 'm11', productId: '4', sampleAreaCm2: 100, sampleWeightGr: 4.48, weightPerCm2: 0.0448, predictedWeightGr: 19.26, deviationPct: 4.13, status: 'OK', lineId: 2, createdAt: randomDate(2) },
  { id: 'm12', productId: '5', sampleAreaCm2: 100, sampleWeightGr: 4.58, weightPerCm2: 0.0458, predictedWeightGr: 27.96, deviationPct: 8.37, status: 'WARNING', lineId: 3, createdAt: randomDate(1) },
  { id: 'm13', productId: '1', sampleAreaCm2: 100, sampleWeightGr: 4.25, weightPerCm2: 0.0425, predictedWeightGr: 10.45, deviationPct: -0.48, status: 'OK', lineId: 1, createdAt: randomDate(1) },
  { id: 'm14', productId: '3', sampleAreaCm2: 100, sampleWeightGr: 4.24, weightPerCm2: 0.0424, predictedWeightGr: 22.07, deviationPct: 0.32, status: 'OK', lineId: 2, createdAt: randomDate(0) }
]

let measurements: Measurement[] = [...mockMeasurements]

export function registerMeasurementsIpc(): void {
  ipcMain.handle('measurements:save', async (_, data: Omit<Measurement, 'id' | 'createdAt'>) => {
    const measurement: Measurement = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    }
    measurements.unshift(measurement)
    return measurement
  })

  ipcMain.handle(
    'measurements:list',
    async (
      _,
      filters?: {
        productId?: string
        lineId?: number
        dateFrom?: string
        dateTo?: string
      }
    ) => {
      let result = [...measurements]
      if (filters?.productId) result = result.filter((m) => m.productId === filters.productId)
      if (filters?.lineId) result = result.filter((m) => m.lineId === filters.lineId)
      if (filters?.dateFrom)
        result = result.filter((m) => new Date(m.createdAt) >= new Date(filters.dateFrom!))
      if (filters?.dateTo)
        result = result.filter((m) => new Date(m.createdAt) <= new Date(filters.dateTo!))
      return result.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    }
  )

  ipcMain.handle('reports:export', async (_, data: Measurement[]) => {
    const rows = [
      'Tarih,Hat,Ürün ID,Örnek Ağırlığı (g),Tahmin (g),Sapma (%),Durum,Not',
      ...data.map(
        (m) =>
          `"${new Date(m.createdAt).toLocaleString('tr-TR')}",${m.lineId},${m.productId},${m.sampleWeightGr},${m.predictedWeightGr.toFixed(2)},${m.deviationPct.toFixed(2)},${m.status},"${m.operatorNote ?? ''}"`
      )
    ]
    return { csv: rows.join('\n') }
  })
}
