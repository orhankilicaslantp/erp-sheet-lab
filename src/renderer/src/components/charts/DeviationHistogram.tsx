import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'
import type { Measurement } from '../../types'

interface DeviationHistogramProps {
  measurements: Measurement[]
}

export function DeviationHistogram({ measurements }: DeviationHistogramProps) {
  const buckets: Record<string, number> = {
    '< -10%': 0,
    '-10 ~ -5%': 0,
    '-5 ~ 0%': 0,
    '0 ~ +5%': 0,
    '+5 ~ +10%': 0,
    '> +10%': 0
  }

  measurements.forEach((m) => {
    const d = m.deviationPct
    if (d < -10) buckets['< -10%']++
    else if (d < -5) buckets['-10 ~ -5%']++
    else if (d < 0) buckets['-5 ~ 0%']++
    else if (d < 5) buckets['0 ~ +5%']++
    else if (d < 10) buckets['+5 ~ +10%']++
    else buckets['> +10%']++
  })

  const data = Object.entries(buckets).map(([range, count]) => ({ range, count }))

  const getColor = (range: string) => {
    if (range === '< -10%' || range === '> +10%') return '#ef4444'
    if (range === '-10 ~ -5%' || range === '+5 ~ +10%') return '#f59e0b'
    return '#10b981'
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 32% 14%)" vertical={false} />
        <XAxis
          dataKey="range"
          tick={{ fontSize: 10, fill: 'hsl(215 20% 50%)' }}
          tickLine={false}
          axisLine={{ stroke: 'hsl(217 32% 14%)' }}
        />
        <YAxis
          tick={{ fontSize: 10, fill: 'hsl(215 20% 50%)' }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(222 40% 9%)',
            border: '1px solid hsl(217 32% 14%)',
            borderRadius: '6px',
            fontSize: '12px'
          }}
          formatter={(value: number) => [`${value} ölçüm`, 'Adet']}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {data.map((entry) => (
            <Cell key={entry.range} fill={getColor(entry.range)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
