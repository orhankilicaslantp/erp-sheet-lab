import { useState } from 'react'
import { Lock } from 'lucide-react'
import { useScaleStore } from '../../stores/scaleStore'
import { useAuthStore } from '../../stores/authStore'
import { ScaleStatusBadge } from '../scale/ScaleStatusBadge'
import { PinDialog } from '../auth/PinDialog'

interface TopBarProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export function TopBar({ title, subtitle, actions }: TopBarProps) {
  const status = useScaleStore((s) => s.status)
  const { isAdmin } = useAuthStore()
  const [pinOpen, setPinOpen] = useState(false)

  return (
    <>
      <header className="flex h-[60px] flex-shrink-0 items-center justify-between border-b-2 border-[#333] bg-[#141414] px-5">
        <div className="flex items-baseline gap-3">
          <h1 className="text-xl font-black uppercase tracking-wide text-white">{title}</h1>
          {subtitle && (
            <span className="text-sm font-medium text-[#888]">{subtitle}</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {actions}
          <ScaleStatusBadge status={status} />

          {/* Operatör modunda: küçük, göze çarpmayan admin erişim butonu */}
          {!isAdmin && (
            <button
              onClick={() => setPinOpen(true)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#444] transition-colors hover:bg-[#2a2a2a] hover:text-[#777]"
              title="Yönetim girişi"
            >
              <Lock className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      <PinDialog open={pinOpen} onClose={() => setPinOpen(false)} />
    </>
  )
}
