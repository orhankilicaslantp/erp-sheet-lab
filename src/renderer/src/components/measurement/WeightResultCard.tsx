import { cn } from '../../utils/cn'
import {
  fmtWeight,
  fmtDeviation,
  statusRingColor,
  statusLabel,
  statusColor
} from '../../utils/calculations'
import type { CalculationResult, Product } from '../../types'

interface WeightResultCardProps {
  result: CalculationResult | null
  product: Product | null
  sampleAreaCm2: number
}

export function WeightResultCard({ result, product, sampleAreaCm2 }: WeightResultCardProps) {
  if (!result || !product) {
    return (
      <div className="flex flex-col rounded-xl border border-border bg-card p-5">
        <p className="mb-4 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Hesaplama Sonuçları
        </p>
        <div className="flex flex-1 flex-col items-center justify-center py-8">
          <p className="text-sm text-muted-foreground">Ürün seçin ve tartmaya başlayın</p>
        </div>
      </div>
    )
  }

  const rows = [
    {
      label: '1 cm² Ağırlığı',
      value: `${result.weightPerCm2.toFixed(4)} gr/cm²`,
      sub: `${sampleAreaCm2} cm² örnek`
    },
    {
      label: 'Tahmin Edilen Gramaj',
      value: `${fmtWeight(result.predictedWeightGr)} gr`,
      sub: `${product.bladeAreaCm2} cm² bıçak alanı`,
      highlight: false
    },
    {
      label: 'Hedef Gramaj',
      value: `${fmtWeight(product.targetWeightGr)} gr`,
      sub: `±${product.tolerancePct}% tolerans`,
      highlight: false
    },
    {
      label: 'Sapma',
      value: fmtDeviation(result.deviationPct),
      sub: null,
      highlight: true
    }
  ]

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Hesaplama Sonuçları
        </p>
        <span className={cn('rounded-full border px-2.5 py-0.5 text-xs font-semibold', statusRingColor(result.status))}>
          {statusLabel(result.status)}
        </span>
      </div>

      <div className="space-y-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2.5"
          >
            <div>
              <p className="text-xs text-muted-foreground">{row.label}</p>
              {row.sub && <p className="text-[10px] text-muted-foreground/50">{row.sub}</p>}
            </div>
            <p
              className={cn(
                'scale-num text-sm font-semibold',
                row.highlight ? statusColor(result.status) : 'text-foreground'
              )}
            >
              {row.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
