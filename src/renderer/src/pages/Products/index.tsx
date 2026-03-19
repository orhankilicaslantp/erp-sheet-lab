import { useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState
} from '@tanstack/react-table'
import { Plus, Pencil, Trash2, ChevronUp, ChevronDown } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { TopBar } from '../../components/layout/TopBar'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '../../components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../../components/ui/select'
import { useProductStore } from '../../stores/productStore'
import type { Product } from '../../types'

const productSchema = z.object({
  name: z.string().min(2, 'En az 2 karakter'),
  code: z.string().min(2, 'En az 2 karakter'),
  lineId: z.coerce.number().min(1).max(3),
  bladeAreaCm2: z.coerce.number().min(0.1),
  targetWeightGr: z.coerce.number().min(0.01),
  tolerancePct: z.coerce.number().min(0.1).max(20)
})

type ProductFormData = z.infer<typeof productSchema>

export function Products() {
  const { products, addProduct, updateProduct, removeProduct } = useProductStore()
  const [lineFilter, setLineFilter] = useState<string>('all')
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<Product | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { tolerancePct: 5, lineId: 1 }
  })

  const filteredData =
    lineFilter === 'all' ? products : products.filter((p) => p.lineId === parseInt(lineFilter))

  const columns: ColumnDef<Product>[] = [
    { accessorKey: 'name', header: 'Ürün Adı' },
    { accessorKey: 'code', header: 'Kod', size: 110 },
    { accessorKey: 'lineId', header: 'Hat', size: 80, cell: ({ getValue }) => `Hat ${getValue<number>()}` },
    { accessorKey: 'bladeAreaCm2', header: 'Bıçak cm²', size: 120, cell: ({ getValue }) => `${getValue<number>()} cm²` },
    { accessorKey: 'targetWeightGr', header: 'Hedef (gr)', size: 120, cell: ({ getValue }) => `${getValue<number>()} gr` },
    { accessorKey: 'tolerancePct', header: 'Tolerans', size: 100, cell: ({ getValue }) => `±${getValue<number>()}%` },
    {
      id: 'actions',
      header: '',
      size: 100,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => openEdit(row.original)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-accent text-muted-foreground transition-colors hover:text-foreground"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => setDeleteConfirm(row.original)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition-colors hover:bg-red-500/10 hover:text-red-400 text-muted-foreground"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )
    }
  ]

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { globalFilter, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  const openCreate = () => {
    setEditProduct(null)
    reset({ tolerancePct: 5, lineId: 1 })
    setDialogOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditProduct(product)
    reset(product)
    setDialogOpen(true)
  }

  const onSubmit = async (data: ProductFormData) => {
    setSubmitting(true)
    try {
      if (editProduct) {
        const updated = await window.api.products.update(editProduct.id, data)
        updateProduct(editProduct.id, updated)
      } else {
        const created = await window.api.products.create(data as Omit<Product, 'id'>)
        addProduct(created)
      }
      setDialogOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    await window.api.products.delete(deleteConfirm.id)
    removeProduct(deleteConfirm.id)
    setDeleteConfirm(null)
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar
        title="ÜRÜN YÖNETİMİ"
        subtitle={`${products.length} ürün`}
        actions={
          <Button size="lg" onClick={openCreate}>
            <Plus className="h-5 w-5" />
            YENİ ÜRÜN
          </Button>
        }
      />

      <div className="flex flex-1 flex-col overflow-hidden p-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex gap-2">
            {['all', '1', '2', '3'].map((line) => (
              <button
                key={line}
                onClick={() => setLineFilter(line)}
                className={`flex h-12 cursor-pointer items-center rounded-xl px-5 text-sm font-black uppercase tracking-wide transition-colors active:scale-95 ${
                  lineFilter === line
                    ? 'border-2 border-primary/40 bg-primary/15 text-primary'
                    : 'border-2 border-transparent bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {line === 'all' ? 'TÜMÜ' : `HAT ${line}`}
              </button>
            ))}
          </div>
          <Input
            placeholder="Ürün ara..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="max-w-xs"
          />
        </div>

        <div className="flex-1 overflow-auto rounded-2xl border-2 border-border">
          <table className="w-full">
            <thead className="sticky top-0 z-10 bg-card">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b-2 border-border">
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-5 py-3 text-left text-xs font-black uppercase tracking-widest text-muted-foreground"
                      style={{ width: header.getSize() }}
                    >
                      {header.isPlaceholder ? null : (
                        <button
                          className="flex cursor-pointer items-center gap-1 hover:text-foreground"
                          onClick={header.column.getToggleSortingHandler()}
                        >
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
                    Ürün bulunamadı
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="h-[64px] border-b border-border/50 transition-colors hover:bg-muted/30">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-5 text-base">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ürün ekle/düzenle dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">{editProduct ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-2 block text-sm font-bold">Ürün Adı</Label>
                <Input {...register('name')} placeholder="Salata Kabı 400ml" />
                {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
              </div>
              <div>
                <Label className="mb-2 block text-sm font-bold">Ürün Kodu</Label>
                <Input {...register('code')} placeholder="SKB-400" />
                {errors.code && <p className="mt-1 text-sm text-red-400">{errors.code.message}</p>}
              </div>
            </div>
            <div>
              <Label className="mb-2 block text-sm font-bold">Extruder Hattı</Label>
              <Controller
                name="lineId"
                control={control}
                render={({ field }) => (
                  <Select value={String(field.value)} onValueChange={(v) => field.onChange(parseInt(v))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Hat seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Hat 1</SelectItem>
                      <SelectItem value="2">Hat 2</SelectItem>
                      <SelectItem value="3">Hat 3</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="mb-2 block text-sm font-bold">Bıçak Alanı (cm²)</Label>
                <Input {...register('bladeAreaCm2')} type="number" step="0.1" placeholder="245.8" />
                {errors.bladeAreaCm2 && <p className="mt-1 text-sm text-red-400">{errors.bladeAreaCm2.message}</p>}
              </div>
              <div>
                <Label className="mb-2 block text-sm font-bold">Hedef Gramaj (gr)</Label>
                <Input {...register('targetWeightGr')} type="number" step="0.01" placeholder="10.5" />
                {errors.targetWeightGr && <p className="mt-1 text-sm text-red-400">{errors.targetWeightGr.message}</p>}
              </div>
              <div>
                <Label className="mb-2 block text-sm font-bold">Tolerans (%)</Label>
                <Input {...register('tolerancePct')} type="number" step="0.1" placeholder="5" />
                {errors.tolerancePct && <p className="mt-1 text-sm text-red-400">{errors.tolerancePct.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" size="lg" onClick={() => setDialogOpen(false)} disabled={submitting}>
                İptal
              </Button>
              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? 'Kaydediliyor...' : editProduct ? 'Güncelle' : 'Ekle'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Silme onayı */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl">Ürünü Sil?</DialogTitle>
          </DialogHeader>
          <p className="text-base text-muted-foreground">
            <strong className="text-foreground">{deleteConfirm?.name}</strong> ürününü silmek istediğinizden emin misiniz?
          </p>
          <DialogFooter>
            <Button variant="outline" size="lg" onClick={() => setDeleteConfirm(null)}>İptal</Button>
            <Button variant="destructive" size="lg" onClick={handleDelete}>Sil</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
