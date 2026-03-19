import { create } from 'zustand'

// Backend developer: PIN'i buradan değiştirin veya IPC üzerinden yapılandırın
const ADMIN_PIN = '1234'

interface AuthStore {
  isAdmin: boolean
  unlock: (pin: string) => boolean
  lock: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  isAdmin: false,
  unlock: (pin: string) => {
    if (pin === ADMIN_PIN) {
      set({ isAdmin: true })
      return true
    }
    return false
  },
  lock: () => set({ isAdmin: false })
}))
