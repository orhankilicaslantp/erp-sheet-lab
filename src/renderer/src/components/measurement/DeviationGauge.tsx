import { cn } from '../../utils/cn'
import type { CalculationResult, Product } from '../../types'

interface DeviationGaugeProps {
  result: CalculationResult | null
  product: Product | null
}

export function DeviationGauge({ result, product }: DeviationGaugeProps) {
  if (!result || !product) return null

  const { deviationPct, status } = result
  const tol = product.tolerancePct
  const maxRange = tol * 3

  const clampedVal = Math.max(-maxRange, Math.min(maxRange, deviationPct))
  const percent = ((clampedVal + maxRange) / (maxRange * 2)) * 100

  const okLeft = 50 - (tol / maxRange) * 50
  const okWidth = (tol / maxRange) * 100
  const warnLeftL = 50 - (tol * 2 / maxRange) * 50
  const warnWidthL = (tol / maxRange) * 50
  const warnLeftR = 50 + (tol / maxRange) * 50
  const warnWidthR = (tol / maxRange) * 50

  /* Gösterge rengi: dolu, yüksek kontrast */
  const indicatorColor =
    status === 'OK' ? 'bg-green-500' : status === 'WARNING' ? 'bg-amber-400' : 'bg-red-500'

  const deviationColor =
    status === 'OK' ? 'text-green-400' : status === 'WARNING' ? 'text-amber-400' : 'text-red-400'

  return (
    <div className="rounded-2xl border-2 border-[#333] bg-[#1a1a1a] p-5">
      <p className="mb-4 text-xs font-black uppercase tracking-[0.2em] text-[#888]">
        SAPMA GÖSTERGESİ
      </p>

      <div className="relative h-6 w-full overflow-hidden rounded-full bg-[#2a2a2a]">
        {/* Renk bölgeleri — dolu, görünür renkler */}
        <div className="absolute inset-y-0 bg-red-700"
          style={{ left: 0, width: `${warnLeftL}%` }} />
        <div className="absolute inset-y-0 bg-amber-600"
          style={{ left: `${warnLeftL}%`, width: `${warnWidthL}%` }} />
        <div className="absolute inset-y-0 bg-green-600"
          style={{ left: `${okLeft}%`, width: `${okWidth}%` }} />
        <div className="absolute inset-y-0 bg-amber-600"
          style={{ left: `${warnLeftR}%`, width: `${warnWidthR}%` }} />
        <div className="absolute inset-y-0 bg-red-700"
          style={{ left: `${warnLeftR + warnWidthR}%`, right: 0 }} />

        {/* Merkez çizgi */}
        <div className="absolute inset-y-0 w-[2px] bg-white/50" style={{ left: '50%' }} />

        {/* Gösterge ibresi */}
        <div
          className={cn(
            'absolute top-0.5 bottom-0.5 w-3 -translate-x-1/2 rounded-full transition-all duration-500 shadow-lg',
            indicatorColor
          )}
          style={{ left: `${percent}%` }}
        />
      </div>

      <div className="mt-1.5 flex justify-between px-1 text-[9px] font-bold text-[#666]">
        <span>-{maxRange.toFixed(0)}%</span>
        <span>-{tol}%</span>
        <span>0%</span>
        <span>+{tol}%</span>
        <span>+{maxRange.toFixed(0)}%</span>
      </div>

      <p className={cn('mt-4 text-center text-4xl font-black scale-num', deviationColor)}>
        {deviationPct >= 0 ? '+' : ''}{deviationPct.toFixed(2)}%
      </p>
      <p className="mt-1 text-center text-xs font-bold text-[#777]">Hedeften sapma</p>
    </div>
  )
}
