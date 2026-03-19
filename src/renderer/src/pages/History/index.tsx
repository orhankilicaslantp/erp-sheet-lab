import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState
} from '@tanstack/react-table'
import { Download, ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from 'lucide-react'

import { TopBar } from '../../components/layout/TopBar'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Badge } from '../../components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../../components/ui/select'
import { useMeasurementStore } from '../../stores/measurementStore'
import { useProductStore } from '../../stores/productStore'
import { statusLabel } from '../../utils/calculations'
import type { Measurement, MeasurementStatus } from '../../types'

function statusVariant(s: MeasurementStatus) {
  if (s === 'OK') return 'ok' as const
  if (s === 'WARNING') return 'warning' as const
  return 'error' as const
}

export function History() {
  const { measurements } = useMeasurementStore()
  const { products } = useProductStore()

  const [lineFilter, setLineFilter] = useState<string>('all')
  const [productFilter, setProductFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [exporting, setExporting] = useState(false)

  const filtered = useMemo(() => {
    return measurements.filter((m) => {
      if (lineFilter !== 'all' && m.lineId !== parseInt(lineFilter)) return false
      if (productFilter !== 'all' && m.productId !== productFilter) return false
      if (statusFilter !== 'all' && m.status !== statusFilter) return false
      if (dateFrom && new Date(m.createdAt) < new Date(dateFrom)) return false
      if (dateTo && new Date(m.createdAt) > new Date(dateTo + 'T23:59:59')) return false
      return true
    })
  }, [measurements, lineFilter, productFilter, statusFilter, dateFrom, dateTo])

  const columns: ColumnDef<Measurement>[] = [
    {
      accessorKey: 'createdAt',
      header: 'Tarih / Saat',
      size: 155,
      cell: ({ getValue }) =>
        format(new Date(getValue<string>()), 'dd MMM yyyy HH:mm', { locale: tr })
    },
    { accessorKey: 'lineId', header: 'Hat', size: 70, cell: ({ getValue }) => `Hat ${getValue<number>()}` },
    {
      accessorKey: 'productId',
      header: 'Ürün',
      cell: ({ getValue }) => {
        const p = products.find((x) => x.id === getValue<string>())
        return p ? p.name : getValue<string>()
      }
    },
    {
      accessorKey: 'sampleWeightGr',
      header: 'Örnek (gr)',
      size: 115,
      cell: ({ getValue }) => `${getValue<number>().toFixed(2)} gr`
    },
    {
      accessorKey: 'predictedWeightGr',
      header: 'Tahmin (gr)',
      size: 120,
      cell: ({ getValue }) => `${getValue<number>().toFixed(2)} gr`
    },
    {
      accessorKey: 'deviationPct',
      header: 'Sapma',
      size: 100,
      cell: ({ getValue }) => {
        const v = getValue<number>()
        return (
          <span className={`scale-num font-bold ${v >= 0 ? 'text-amber-400' : 'text-blue-400'}`}>
            {v >= 0 ? '+' : ''}{v.toFixed(2)}%
          </span>
        )
      }
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      size: 100,
      cell: ({ getValue }) => {
        const s = getValue<MeasurementStatus>()
        return <Badge variant={statusVariant(s)} className="text-sm font-bold px-3 py-1">{statusLabel(s)}</Badge>
      }
    }
  ]

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } }
  })

  const handleExport = async () => {
    setExporting(true)
    try {
      const { csv } = await window.api.reports.export(filtered)
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `olcumler_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar
        title="ÖLÇÜM GEÇMİŞİ"
        subtitle={`${filtered.length} kayıt`}
        actions={
          <Button variant="outline" size="lg" onClick={handleExport} disabled={exporting}>
            <Download className="h-5 w-5" />
            CSV İNDİR
          </Button>
        }
      />

      <div className="flex flex-1 flex-col overflow-hidden p-4">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="flex gap-1.5">
            {['all', '1', '2', '3'].map((line) => (
              <button
                key={line}
                onClick={() => setLineFilter(line)}
                className={`flex h-12 cursor-pointer items-center rounded-xl px-4 text-sm font-black uppercase tracking-wide transition-colors ${
                  lineFilter === line
                    ? 'border-2 border-primary/40 bg-primary/15 text-primary'
                    : 'border-2 border-transparent bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {line === 'all' ? 'TÜMÜ' : `HAT ${line}`}
              </button>
            ))}
          </div>

          <Select value={productFilter} onValueChange={setProductFilter}>
            <SelectTrigger className="w-52">
              <SelectValue placeholder="Tüm Ürünler" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm Ürünler</SelectItem>
              {products.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Tüm Durumlar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm Durumlar</SelectItem>
              <SelectItem value="OK">Uygun</SelectItem>
              <SelectItem value="WARNING">Uyarı</SelectItem>
              <SelectItem value="ERROR">Hata</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-36 text-sm" />
            <span className="text-muted-foreground">—</span>
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-36 text-sm" />
          </div>
        </div>

        <div className="flex-1 overflow-auto rounded-2xl border-2 border-border">
          <table className="w-full">
            <thead className="sticky top-0 z-10 bg-card">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b-2 border-border">
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-xs font-black uppercase tracking-widest text-muted-foreground"
                      style={{ width: header.getSize() }}
                    >
                      {header.isPlaceholder ? null : (
                        <button className="flex cursor-pointer items-center gap-1 hover:text-foreground" onClick={header.column.getToggleSortingHandler()}>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getIsSorted() === 'asc' && <ChevronUp className="h-3 w-3" />}
                          {header.column.getIsSorted() === 'desc' && <ChevronDown className="h-3 w-3" />}
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="py-16 text-center text-base text-muted-foreground">
                    Ölçüm bulunamadı
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="h-[60px] border-b border-border/50 transition-colors hover:bg-muted/30">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 text-base">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            Sayfa {table.getState().pagination.pageIndex + 1} / {table.getPageCount() || 1}
            {' '}&nbsp;·&nbsp;{' '}
            {filtered.length} kayıt
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-muted transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-muted transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
