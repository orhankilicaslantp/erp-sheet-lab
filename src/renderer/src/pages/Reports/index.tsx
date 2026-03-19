import { useState, useMemo } from 'react'
import { WeightTrendChart } from '../../components/charts/WeightTrendChart'
import { DeviationHistogram } from '../../components/charts/DeviationHistogram'
import { TopBar } from '../../components/layout/TopBar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../../components/ui/select'
import { useMeasurementStore } from '../../stores/measurementStore'
import { useProductStore } from '../../stores/productStore'
import { CheckCircle2, AlertTriangle, XCircle, Activity } from 'lucide-react'
import { cn } from '../../utils/cn'

export function Reports() {
  const { measurements } = useMeasurementStore()
  const { products } = useProductStore()
  const [selectedProductId, setSelectedProductId] = useState<string>('all')
  const [lineFilter, setLineFilter] = useState<string>('all')

  const filtered = useMemo(() => {
    return measurements.filter((m) => {
      if (lineFilter !== 'all' && m.lineId !== parseInt(lineFilter)) return false
      if (selectedProductId !== 'all' && m.productId !== selectedProductId) return false
      return true
    })
  }, [measurements, lineFilter, selectedProductId])

  const selectedProduct =
    selectedProductId !== 'all' ? products.find((p) => p.id === selectedProductId) ?? null : null

  const total = filtered.length
  const okCount = filtered.filter((m) => m.status === 'OK').length
  const warnCount = filtered.filter((m) => m.status === 'WARNING').length
  const errorCount = filtered.filter((m) => m.status === 'ERROR').length
  const avgPredicted = total > 0 ? filtered.reduce((s, m) => s + m.predictedWeightGr, 0) / total : 0
  const avgDeviation = total > 0 ? filtered.reduce((s, m) => s + m.deviationPct, 0) / total : 0
  const stdDev =
    total > 1
      ? Math.sqrt(filtered.reduce((s, m) => s + Math.pow(m.deviationPct - avgDeviation, 2), 0) / (total - 1))
      : 0

  const stats = [
    { label: 'TOPLAM', value: total, suffix: 'ölçüm', icon: Activity, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'UYGUN', value: okCount, suffix: `${total > 0 ? ((okCount / total) * 100).toFixed(0) : 0}%`, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'UYARI', value: warnCount, suffix: `${total > 0 ? ((warnCount / total) * 100).toFixed(0) : 0}%`, icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
    { label: 'HATA', value: errorCount, suffix: `${total > 0 ? ((errorCount / total) * 100).toFixed(0) : 0}%`, icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' }
  ]

  return (
    <div className="flex h-full flex-col">
      <TopBar title="RAPORLAR" subtitle="Analiz & İstatistik" />

      <div className="flex flex-1 flex-col gap-4 overflow-auto p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1.5">
            {['all', '1', '2', '3'].map((line) => (
              <button
                key={line}
                onClick={() => setLineFilter(line)}
                className={`flex h-12 cursor-pointer items-center rounded-xl px-5 text-sm font-black uppercase tracking-wide transition-colors ${
                  lineFilter === line
                    ? 'border-2 border-primary/40 bg-primary/15 text-primary'
                    : 'border-2 border-transparent bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {line === 'all' ? 'TÜM HATLAR' : `HAT ${line}`}
              </button>
            ))}
          </div>
          <Select value={selectedProductId} onValueChange={setSelectedProductId}>
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Tüm Ürünler" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm Ürünler</SelectItem>
              {products.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="ml-auto flex gap-6 text-sm">
            <span className="text-muted-foreground">
              Ort. Gramaj: <strong className="scale-num text-foreground">{avgPredicted.toFixed(2)} gr</strong>
            </span>
            <span className="text-muted-foreground">
              Ort. Sapma:{' '}
              <strong className={cn('scale-num', avgDeviation >= 0 ? 'text-amber-400' : 'text-blue-400')}>
                {avgDeviation >= 0 ? '+' : ''}{avgDeviation.toFixed(2)}%
              </strong>
            </span>
            <span className="text-muted-foreground">
              Std. Sapma: <strong className="scale-num text-foreground">{stdDev.toFixed(2)}%</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {stats.map(({ label, value, suffix, icon: Icon, color, bg }) => (
            <div key={label} className={cn('rounded-2xl border-2 p-5', bg)}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">{label}</p>
                <Icon className={cn('h-5 w-5', color)} />
              </div>
              <p className={cn('scale-num text-5xl font-black', color)}>{value}</p>
              <p className="mt-1 text-sm font-bold text-muted-foreground">{suffix}</p>
            </div>
          ))}
        </div>

        <div className="grid flex-1 grid-cols-2 gap-4">
          <div className="flex flex-col rounded-2xl border-2 border-border bg-card p-4">
            <p className="mb-3 text-xs font-black uppercase tracking-widest text-muted-foreground">
              GRAMAJ TRENDİ{selectedProduct ? ` — ${selectedProduct.name}` : ''}
            </p>
            <div className="flex-1 min-h-[180px]">
              <WeightTrendChart measurements={filtered} product={selectedProduct} />
            </div>
          </div>
          <div className="flex flex-col rounded-2xl border-2 border-border bg-card p-4">
            <p className="mb-3 text-xs font-black uppercase tracking-widest text-muted-foreground">
              SAPMA DAĞILIMI
            </p>
            <div className="flex-1 min-h-[180px]">
              <DeviationHistogram measurements={filtered} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
