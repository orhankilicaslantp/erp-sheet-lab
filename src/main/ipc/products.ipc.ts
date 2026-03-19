import { ipcMain } from 'electron'
import type { Product } from '../../shared/types'

// Backend developer: Bu handler'ları SQLite veya başka bir veritabanına bağlayın.
// Şu an bellekte mock veri tutulmaktadır.

let products: Product[] = [
  {
    id: '1',
    name: '150cc Sızdırmaz',
    code: 'TP400',
    lineId: 1,
    bladeAreaCm2: 150.0,
    targetWeightGr: 6.00,
    tolerancePct: 5
  },
  {
    id: '2',
    name: '500cc Sızdırmaz',
    code: 'TP403',
    lineId: 1,
    bladeAreaCm2: 262.5,
    targetWeightGr: 10.50,
    tolerancePct: 5
  },
  {
    id: '3',
    name: '1000cc Sızdırmaz',
    code: 'TP405',
    lineId: 2,
    bladeAreaCm2: 417.5,
    targetWeightGr: 16.70,
    tolerancePct: 5
  },
  {
    id: '4',
    name: '2000cc Sızdırmaz',
    code: 'TP309',
    lineId: 2,
    bladeAreaCm2: 867.5,
    targetWeightGr: 34.70,
    tolerancePct: 5
  },
  {
    id: '5',
    name: '22cm BLS Tabak',
    code: 'VR220-BLS',
    lineId: 3,
    bladeAreaCm2: 225.0,
    targetWeightGr: 9.00,
    tolerancePct: 5
  }
]

export function registerProductsIpc(): void {
  ipcMain.handle('products:list', async () => {
    return products
  })

  ipcMain.handle('products:create', async (_, data: Omit<Product, 'id'>) => {
    const newProduct: Product = { ...data, id: Date.now().toString() }
    products.push(newProduct)
    return newProduct
  })

  ipcMain.handle('products:update', async (_, id: string, data: Partial<Product>) => {
    const idx = products.findIndex((p) => p.id === id)
    if (idx === -1) throw new Error('Ürün bulunamadı')
    products[idx] = { ...products[idx], ...data }
    return products[idx]
  })

  ipcMain.handle('products:delete', async (_, id: string) => {
    products = products.filter((p) => p.id !== id)
    return { success: true }
  })
}
