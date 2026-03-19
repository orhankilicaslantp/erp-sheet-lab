import { useState, useEffect } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { Delete } from 'lucide-react'
import { cn } from '../../utils/cn'

interface PinDialogProps {
  open: boolean
  onClose: () => void
}

const NUMPAD = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['DEL', '0', 'OK']
]

export function PinDialog({ open, onClose }: PinDialogProps) {
  const { unlock } = useAuthStore()
  const [digits, setDigits] = useState('')
  const [error, setError] = useState(false)
  const [shake, setShake] = useState(false)

  useEffect(() => {
    if (!open) {
      setDigits('')
      setError(false)
      setShake(false)
    }
  }, [open])

  const press = (key: string) => {
    setError(false)
    if (key === 'DEL') {
      setDigits((d) => d.slice(0, -1))
      return
    }
    if (key === 'OK') {
      validate()
      return
    }
    if (digits.length >= 6) return
    const next = digits + key
    setDigits(next)
    if (next.length === 4) {
      // 4 rakamda otomatik doğrula
      setTimeout(() => validate(next), 120)
    }
  }

  const validate = (pin?: string) => {
    const toCheck = pin ?? digits
    const ok = unlock(toCheck)
    if (ok) {
      onClose()
    } else {
      setShake(true)
      setError(true)
      setTimeout(() => {
        setDigits('')
        setShake(false)
      }, 600)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div className="w-[320px] overflow-hidden rounded-2xl border-2 border-[#333] bg-[#141414]">
        {/* Başlık */}
        <div className="border-b-2 border-[#333] px-6 py-4 text-center">
          <p className="text-lg font-black uppercase tracking-widest text-white">
            YÖNETİM GİRİŞİ
          </p>
          <p className="mt-1 text-sm text-[#888]">PIN kodunu girin</p>
        </div>

        {/* PIN gösterge */}
        <div className="flex items-center justify-center gap-4 py-6">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                'h-5 w-5 rounded-full border-2 transition-all duration-150',
                digits.length > i
                  ? error
                    ? 'border-red-500 bg-red-500'
                    : 'border-white bg-white'
                  : 'border-[#555] bg-transparent',
                shake && 'animate-blink'
              )}
            />
          ))}
        </div>

        {error && (
          <p className="mb-2 text-center text-sm font-bold text-red-400">
            Yanlış PIN. Tekrar deneyin.
          </p>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2 p-4">
          {NUMPAD.flat().map((key) => (
            <button
              key={key}
              onClick={() => press(key)}
              disabled={key === 'OK' && digits.length === 0}
              className={cn(
                'flex h-[64px] cursor-pointer items-center justify-center rounded-xl text-2xl font-black transition-all active:scale-95 disabled:opacity-30',
                key === 'DEL'
                  ? 'bg-[#2a2a2a] text-[#aaa] hover:bg-[#383838]'
                  : key === 'OK'
                    ? 'bg-green-600 text-white hover:bg-green-500'
                    : 'bg-[#2a2a2a] text-white hover:bg-[#383838]'
              )}
            >
              {key === 'DEL' ? <Delete className="h-6 w-6" /> : key}
            </button>
          ))}
        </div>

        {/* İptal */}
        <div className="border-t-2 border-[#333] p-3">
          <button
            onClick={onClose}
            className="w-full cursor-pointer rounded-xl py-3 text-sm font-bold text-[#888] transition-colors hover:bg-[#2a2a2a] hover:text-white"
          >
            İPTAL
          </button>
        </div>
      </div>
    </div>
  )
}
