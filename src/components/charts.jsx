import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCompact, formatDateShort, formatNPR } from '../lib/format.js'

export const CHART_COLORS = ['#0fa89a', '#22364e', '#f59e0b', '#8b5cf6', '#0ea5e9', '#f43f5e', '#14b8a6']

function TooltipCard({ active, payload, label, valueFormatter }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-lift backdrop-blur dark:border-white/10 dark:bg-[#122338]/95">
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="flex items-center gap-2 text-[12px] text-navy-900 dark:text-slate-100">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color || entry.fill }} />
          <span className="capitalize text-slate-500 dark:text-slate-400">{entry.name}</span>
          <span className="tabular ml-auto font-semibold">
            {valueFormatter ? valueFormatter(entry.value) : formatCompact(entry.value)}
          </span>
        </p>
      ))}
    </div>
  )
}

const axisStyle = {
  fontSize: 11,
  fill: '#94a3b8',
}

export function MovementChart({ data = [], height = 248 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} barGap={6} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="barIn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#26c4b2" />
            <stop offset="100%" stopColor="#0a867d" />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.18)" strokeDasharray="3 4" />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateShort}
          tick={axisStyle}
          axisLine={false}
          tickLine={false}
          dy={6}
        />
        <YAxis tick={axisStyle} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip
          cursor={{ fill: 'rgba(148,163,184,0.08)' }}
          content={<TooltipCard />}
        />
        <Bar dataKey="in" name="Received" fill="url(#barIn)" radius={[4, 4, 0, 0]} maxBarSize={22} />
        <Bar dataKey="out" name="Issued" fill="#22364e" radius={[4, 4, 0, 0]} maxBarSize={22} opacity={0.72} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function SalesChart({ data = [], height = 248 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 6, left: -14, bottom: 0 }}>
        <defs>
          <linearGradient id="salesArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0fa89a" stopOpacity={0.34} />
            <stop offset="100%" stopColor="#0fa89a" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.18)" strokeDasharray="3 4" />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateShort}
          tick={axisStyle}
          axisLine={false}
          tickLine={false}
          dy={6}
        />
        <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={formatCompact} />
        <Tooltip content={<TooltipCard valueFormatter={formatNPR} />} />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Sales"
          stroke="#0fa89a"
          strokeWidth={2.2}
          fill="url(#salesArea)"
          dot={{ r: 3, strokeWidth: 2, fill: '#fff', stroke: '#0fa89a' }}
          activeDot={{ r: 4 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function CategoryDonut({ data = [], height = 210 }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="category"
            innerRadius="62%"
            outerRadius="94%"
            paddingAngle={2}
            strokeWidth={0}
          >
            {data.map((entry, index) => (
              <Cell key={entry.category} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<TooltipCard valueFormatter={formatNPR} />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 top-[42%] -translate-y-1/2 text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">Stock value</p>
        <p className="tabular mt-0.5 font-display text-lg font-bold text-navy-950 dark:text-white">
          {formatCompact(total)}
        </p>
      </div>
    </div>
  )
}
