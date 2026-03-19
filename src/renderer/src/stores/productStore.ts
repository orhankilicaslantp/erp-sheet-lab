import { create } from 'zustand'
import type { Product } from '../types'

interface ProductStore {
  products: Product[]
  loading: boolean
  setProducts: (products: Product[]) => void
  addProduct: (product: Product) => void
  updateProduct: (id: string, data: Partial<Product>) => void
  removeProduct: (id: string) => void
  setLoading: (loading: boolean) => void
}

export const useProductStore = create<ProductStore>((set) => ({
  products: [],
  loading: false,
  setProducts: (products) => set({ products }),
  addProduct: (product) => set((state) => ({ products: [...state.products, product] })),
  updateProduct: (id, data) =>
    set((state) => ({
      products: state.products.map((p) => (p.id === id ? { ...p, ...data } : p))
    })),
  removeProduct: (id) =>
    set((state) => ({ products: state.products.filter((p) => p.id !== id) })),
  setLoading: (loading) => set({ loading })
}))
