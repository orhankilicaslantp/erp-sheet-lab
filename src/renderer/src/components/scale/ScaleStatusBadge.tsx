import { Wifi, WifiOff } from 'lucide-react'
import { cn } from '../../utils/cn'
import type { ScaleStatus } from '../../types'

export function ScaleStatusBadge({ status }: { status: ScaleStatus }) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold',
        /* Dolu renkler — ucuz ekranda okunaklı */
        status.connected
          ? 'bg-green-700 text-white'
          : 'bg-red-700 text-white'
      )}
    >
      {status.connected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
      {status.connected
        ? `TERAZİ BAĞLI${status.port ? ` (${status.port})` : ''}`
        : 'TERAZİ BAĞLI DEĞİL'}
    </div>
  )
}
