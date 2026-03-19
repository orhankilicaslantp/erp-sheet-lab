import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Legend
} from 'recharts'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'
import type { Measurement, Product } from '../../types'

interface WeightTrendChartProps {
  measurements: Measurement[]
  product: Product | null
}

export function WeightTrendChart({ measurements, product }: WeightTrendChartProps) {
  const data = measurements
    .filter((m) => !product || m.productId === product.id)
    .slice(0, 30)
    .reverse()
    .map((m) => ({
      date: format(new Date(m.createdAt), 'dd MMM HH:mm', { locale: tr }),
      tahmin: parseFloat(m.predictedWeightGr.toFixed(2)),
      hedef: product?.targetWeightGr ?? 0
    }))

  if (data.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Gösterilecek veri yok
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 32% 14%)" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: 'hsl(215 20% 50%)' }}
          tickLine={false}
          axisLine={{ stroke: 'hsl(217 32% 14%)' }}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 10, fill: 'hsl(215 20% 50%)' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${v}g`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(222 40% 9%)',
            border: '1px solid hsl(217 32% 14%)',
            borderRadius: '6px',
            fontSize: '12px'
          }}
          labelStyle={{ color: 'hsl(210 40% 96%)' }}
          formatter={(value: number, name: string) => [
            `${value} gr`,
            name === 'tahmin' ? 'Tahmin' : 'Hedef'
          ]}
        />
        <Legend
          formatter={(value) => (value === 'tahmin' ? 'Tahmin Edilen' : 'Hedef')}
          wrapperStyle={{ fontSize: '11px' }}
        />
        {product && (
          <ReferenceLine
            y={product.targetWeightGr}
            stroke="hsl(217 91% 60%)"
            strokeDasharray="4 4"
            strokeWidth={1}
          />
        )}
        <Line
          type="monotone"
          dataKey="tahmin"
          stroke="#10b981"
          strokeWidth={2}
          dot={{ r: 3, fill: '#10b981' }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
