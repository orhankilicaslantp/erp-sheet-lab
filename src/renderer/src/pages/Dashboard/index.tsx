import { useState, useEffect, useRef } from 'react'
import { TopBar } from '../../components/layout/TopBar'
import { ScaleLiveDisplay } from '../../components/scale/ScaleLiveDisplay'
import { useScaleStore } from '../../stores/scaleStore'
import { useProductStore } from '../../stores/productStore'
import { useMeasurementStore } from '../../stores/measurementStore'
import { useCalculation } from '../../hooks/useCalculation'
import { calculate, fmtWeight, fmtDeviation, statusLabel } from '../../utils/calculations'
import {
  CheckCircle2, AlertTriangle, XCircle,
  Lock, ClipboardCheck, Loader2,
  Search, X, ChevronLeft
} from 'lucide-react'
import { cn } from '../../utils/cn'
import type { LineId, MeasurementStatus, Product } from '../../types'

/* ------------------------------------------------------------------ */
type Step = 'select' | 'instruct' | 'measure'

const SAMPLE_AREA = 100

function StatusBanner({ status, deviationPct }: { status: MeasurementStatus; deviationPct: number }) {
  const cfg = {
    OK:      { bg: 'bg-green-600',  text: 'text-white', icon: <CheckCircle2 className="h-12 w-12 text-white" />,  label: 'UYGUN' },
    WARNING: { bg: 'bg-amber-500',  text: 'text-black', icon: <AlertTriangle className="h-12 w-12 text-black" />, label: 'UYARI' },
    ERROR:   { bg: 'bg-red-600',    text: 'text-white', icon: <XCircle className="h-12 w-12 text-white" />,       label: 'HATA'  }
  }
  const c = cfg[status]
  return (
    <div className={cn('flex items-center gap-4 rounded-2xl px-6 py-4', c.bg)}>
      {c.icon}
      <div>
        <p className={cn('text-4xl font-black uppercase leading-none', c.text)}>{c.label}</p>
        <p className={cn('scale-num mt-1 text-2xl font-bold', c.text)}>{fmtDeviation(deviationPct)} sapma</p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
export function Dashboard() {
  const { reading } = useScaleStore()
  const { products } = useProductStore()
  const { addMeasurement } = useMeasurementStore()

  const [step, setStep] = useState<Step>('select')
  const [selectedProductId, setSelectedProductId] = useState<string>('')
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedFlash, setSavedFlash] = useState(false)
  const [frozenWeight, setFrozenWeight] = useState<number | null>(null)

  const selectedProduct = products.find((p) => p.id === selectedProductId) ?? null
  const displayWeight = frozenWeight ?? (reading?.weightGr ?? null)
  const result = useCalculation(displayWeight, SAMPLE_AREA, selectedProduct)

  const stableTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const readingRef = useRef(reading)
  readingRef.current = reading

  const filteredProducts = search.trim()
    ? products.filter(
        (p) =>
          p.code.toLowerCase().includes(search.toLowerCase()) ||
          p.name.toLowerCase().includes(search.toLowerCase())
      )
    : products

  /* ---- instruct → measure: teraziye bir şey konunca ---- */
  useEffect(() => {
    if (step !== 'instruct') return
    if (reading && reading.weightGr > 1) {
      setStep('measure')
    }
  }, [reading, step])

  /* ---- Auto-lock (sadece measure adımında) ---- */
  useEffect(() => {
    if (step !== 'measure') return
    if (!reading) return

    if (reading.stable && frozenWeight === null && !savedFlash) {
      if (stableTimerRef.current) clearTimeout(stableTimerRef.current)
      stableTimerRef.current = setTimeout(() => {
        if (readingRef.current?.stable) {
          setFrozenWeight(readingRef.current.weightGr)
        }
      }, 700)
    } else if (!reading.stable && frozenWeight === null) {
      if (stableTimerRef.current) {
        clearTimeout(stableTimerRef.current)
        stableTimerRef.current = null
      }
    }
  }, [reading, step])

  /* ---- Auto-save: kilitlendi + ürün seçili ---- */
  useEffect(() => {
    if (frozenWeight !== null && selectedProduct && !saving && !savedFlash) {
      autoSave(frozenWeight, selectedProduct)
    }
  }, [frozenWeight, selectedProduct])

  useEffect(() => {
    return () => { if (stableTimerRef.current) clearTimeout(stableTimerRef.current) }
  }, [])

  const autoSave = async (weight: number, product: Product) => {
    const calc = calculate(weight, SAMPLE_AREA, product)
    setSaving(true)
    try {
      const saved = await window.api.measurements.save({
        productId: product.id,
        sampleAreaCm2: SAMPLE_AREA,
        sampleWeightGr: weight,
        weightPerCm2: calc.weightPerCm2,
        predictedWeightGr: calc.predictedWeightGr,
        deviationPct: calc.deviationPct,
        status: calc.status,
        lineId: product.lineId as LineId
      })
      addMeasurement(saved)
      setSavedFlash(true)
      /* 3 saniye sonra instruct adımına geri dön (aynı ürün, yeni ölçüm) */
      setTimeout(() => {
        setFrozenWeight(null)
        setSavedFlash(false)
        setStep('instruct')
      }, 3000)
    } finally {
      setSaving(false)
    }
  }

  const handleSelectProduct = (id: string) => {
    setSelectedProductId(id)
    setSearch('')
    setStep('instruct')
  }

  const handleChangeProduct = () => {
    setSelectedProductId('')
    setFrozenWeight(null)
    setSavedFlash(false)
    if (stableTimerRef.current) clearTimeout(stableTimerRef.current)
    setStep('select')
  }

  /* ================================================================ */
  /* ADIM 1 — Ürün Seç                                                */
  /* ================================================================ */
  if (step === 'select') {
    return (
      <div className="flex h-full flex-col">
        <TopBar title="ÜRÜN SEÇ" />
        <div className="flex flex-1 flex-col overflow-hidden p-6 gap-4">

          {/* Arama */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#666]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kod veya ürün adı ile ara..."
              className="h-14 w-full rounded-2xl border-2 border-[#333] bg-[#1a1a1a] pl-12 pr-12 text-lg font-medium text-white placeholder:text-[#555] focus:border-blue-500 focus:outline-none"
              autoFocus
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#666] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Ürün listesi — büyük dokunmatik kartlar */}
          <div className="flex flex-1 flex-col gap-2 overflow-auto">
            {filteredProducts.length === 0 ? (
              <div className="flex flex-1 items-center justify-center">
                <p className="text-lg text-[#555]">Eşleşen ürün bulunamadı</p>
              </div>
            ) : (
              filteredProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectProduct(p.id)}
                  className="flex h-[80px] w-full cursor-pointer items-center gap-5 rounded-2xl border-2 border-[#2a2a2a] bg-[#1a1a1a] px-6 text-left transition-all hover:border-blue-500 hover:bg-[#1a1a2e] active:scale-[0.99]"
                >
                  <span className="scale-num w-32 flex-shrink-0 text-xl font-black text-blue-400">
                    {p.code}
                  </span>
                  <div className="h-8 w-px bg-[#333]" />
                  <span className="flex-1 text-xl font-bold text-white">{p.name}</span>
                  <span className="scale-num flex-shrink-0 text-xl font-black text-[#888]">
                    {p.targetWeightGr} gr
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    )
  }

  /* ================================================================ */
  /* ADIM 2 — Talimat                                                 */
  /* ================================================================ */
  if (step === 'instruct') {
    return (
      <div className="flex h-full flex-col">
        <TopBar title={selectedProduct?.code ?? ''} subtitle={selectedProduct?.name} />
        <div className="flex flex-1 flex-col items-center justify-center gap-6 p-6">

          <p className="text-5xl font-black uppercase leading-tight text-center text-white">
            TARTIYA NUMUNE
          </p>
          <p className="text-5xl font-black uppercase leading-tight text-center text-amber-400">
            PARÇASI KOYUN
          </p>

          <button
            onClick={handleChangeProduct}
            className="mt-8 flex cursor-pointer items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-[#555] transition-colors hover:bg-[#1f1f1f] hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
            Ürün Değiştir
          </button>
        </div>
      </div>
    )
  }

  /* ================================================================ */
  /* ADIM 3 — Ölçüm                                                   */
  /* ================================================================ */
  const renderBottomStatus = () => {
    if (savedFlash) {
      return (
        <div className="flex h-[76px] items-center justify-center gap-3 rounded-2xl bg-green-600 text-white">
          <ClipboardCheck className="h-7 w-7" />
          <span className="text-2xl font-black uppercase tracking-wider">KAYDEDİLDİ — RAPORLANDI</span>
        </div>
      )
    }
    if (saving) {
      return (
        <div className="flex h-[76px] items-center justify-center gap-3 rounded-2xl bg-[#2a2a2a] text-[#aaa]">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-xl font-black uppercase tracking-wider">KAYDEDİLİYOR...</span>
        </div>
      )
    }
    if (frozenWeight !== null) {
      return (
        <div className="flex h-[76px] items-center justify-center gap-3 rounded-2xl border-2 border-blue-500/40 bg-blue-600/10">
          <Lock className="h-6 w-6 text-blue-400" />
          <span className="scale-num text-xl font-black text-blue-300">
            {frozenWeight.toFixed(2)} gr — KİLİTLENDİ
          </span>
        </div>
      )
    }
    return (
      <div className="flex h-[76px] items-center justify-center rounded-2xl border-2 border-[#2a2a2a] bg-[#141414]">
        <p className="text-base font-semibold text-[#555]">Terazi stabilleşince otomatik kaydedilir</p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <TopBar
        title={selectedProduct?.code ?? 'ÖLÇÜM'}
        subtitle={selectedProduct?.name}
      />

      <div className="flex flex-1 gap-4 overflow-hidden p-4">

        {/* SOL — terazi */}
        <div className="flex w-[348px] flex-shrink-0 items-center justify-center">
          <ScaleLiveDisplay
            reading={
              frozenWeight !== null
                ? { weightGr: frozenWeight, stable: true, timestamp: '' }
                : (reading ?? null)
            }
          />
        </div>

        {/* SAĞ — sonuçlar */}
        <div className="flex flex-1 flex-col gap-3 min-w-0">

          {/* Ürün bilgi satırı + değiştir */}
          <div className="flex items-center justify-between rounded-2xl border-2 border-[#2a2a2a] bg-[#1a1a1a] px-5 py-3">
            <div className="flex items-center gap-4">
              <span className="scale-num text-lg font-black text-blue-400">{selectedProduct?.code}</span>
              <span className="text-base font-bold text-white">{selectedProduct?.name}</span>
              <span className="text-sm text-[#888]">Hedef: <strong className="text-white">{selectedProduct?.targetWeightGr} gr</strong></span>
              <span className="text-sm text-[#888]">±{selectedProduct?.tolerancePct}%</span>
            </div>
            <button
              onClick={handleChangeProduct}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2a2a2a] px-4 py-2 text-xs font-black uppercase tracking-wide text-[#888] transition-colors hover:bg-[#383838] hover:text-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Değiştir
            </button>
          </div>

          {/* Durum banner */}
          {result ? (
            <StatusBanner status={result.status} deviationPct={result.deviationPct} />
          ) : (
            <div className="flex items-center justify-center rounded-2xl border-2 border-[#2a2a2a] bg-[#141414] py-6">
              <p className="text-base font-semibold text-[#555]">Terazi stabilleşince hesaplanacak</p>
            </div>
          )}

          {/* Metrik tablosu */}
          {result && selectedProduct && (
            <div className="overflow-hidden rounded-2xl border-2 border-[#2a2a2a] bg-[#1a1a1a]">
              <div className="flex items-center justify-between border-b-2 border-[#2a2a2a] px-5 py-3">
                <span className="text-base font-semibold text-[#aaa]">TAHMİN EDİLEN GRAMAJ</span>
                <span className="scale-num text-2xl font-black text-white">{fmtWeight(result.predictedWeightGr)} gr</span>
              </div>
              <div className="flex items-center justify-between border-b-2 border-[#2a2a2a] px-5 py-3">
                <span className="text-base font-semibold text-[#aaa]">HEDEF GRAMAJ</span>
                <span className="scale-num text-2xl font-black text-white">{fmtWeight(selectedProduct.targetWeightGr)} gr</span>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <span className="text-sm font-medium text-[#777]">1 cm² Ağırlığı</span>
                <span className="scale-num text-lg font-bold text-[#aaa]">{result.weightPerCm2.toFixed(4)} gr/cm²</span>
              </div>
            </div>
          )}

          <div className="mt-auto">{renderBottomStatus()}</div>
        </div>
      </div>
    </div>
  )
}
