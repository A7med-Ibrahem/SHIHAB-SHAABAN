import {
  CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import type { ExerciseProgressPoint } from './types'

type WorkoutProgressionChartProps = {
  readonly points: ExerciseProgressPoint[]
  readonly dateLabel: string
  readonly weightLabel: string
  readonly volumeLabel: string
  readonly emptyLabel: string
}

export default function WorkoutProgressionChart({
  points,
  dateLabel,
  weightLabel,
  volumeLabel,
  emptyLabel,
}: WorkoutProgressionChartProps) {
  if (points.length === 0) {
    return <p className="text-body-small text-brand-text-muted">{emptyLabel}</p>
  }

  const data = points.map((point) => ({
    date: point.sessionDate,
    weight: point.maxWeightKg,
    volume: point.totalVolume,
  }))

  return (
    <div className="h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle, #e5e7eb)" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} aria-label={dateLabel} />
          <YAxis yAxisId="weight" tick={{ fontSize: 11 }} allowDecimals={false} />
          <YAxis yAxisId="volume" orientation="right" tick={{ fontSize: 11 }} allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Line
            yAxisId="weight"
            type="monotone"
            dataKey="weight"
            name={weightLabel}
            stroke="var(--brand-primary, #2563eb)"
            strokeWidth={2}
            dot={{ r: 3 }}
            connectNulls
          />
          <Line
            yAxisId="volume"
            type="monotone"
            dataKey="volume"
            name={volumeLabel}
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ r: 3 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
