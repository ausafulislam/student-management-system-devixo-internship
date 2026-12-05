import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatNumber } from '@/lib/formatters'

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function buildSeriesFromStudents(students = [], period = 'month') {
  const now = new Date()

  if (period === 'week') {
    const startOfWeek = new Date(now)
    const day = startOfWeek.getDay()
    const diffToMon = day === 0 ? -6 : 1 - day
    startOfWeek.setHours(0, 0, 0, 0)
    startOfWeek.setDate(startOfWeek.getDate() + diffToMon)

    const counts = Array(7).fill(0)
    students.forEach((s) => {
      const created = new Date(s.createdAt)
      if (Number.isNaN(created.getTime()) || created < startOfWeek) return
      const idx = (created.getDay() + 6) % 7
      counts[idx] += 1
    })

    const points = DAY_LABELS.map((label, idx) => ({ label, value: counts[idx] }))
    const peak = points.reduce(
      (best, cur) => (cur.value > best.value ? cur : best),
      points[0]
    )
    return {
      highlightLabel: 'registrations this week',
      peakText: `Peak: ${peak.label} (${peak.value})`,
      points,
    }
  }

  if (period === 'year') {
    const currentYear = now.getFullYear()
    const years = Array.from({ length: 5 }, (_, idx) => currentYear - 4 + idx)
    const counts = Object.fromEntries(years.map((y) => [y, 0]))
    students.forEach((s) => {
      const created = new Date(s.createdAt)
      if (Number.isNaN(created.getTime())) return
      const y = created.getFullYear()
      if (y in counts) counts[y] += 1
    })

    const points = years.map((y) => ({ label: String(y), value: counts[y] }))
    return {
      highlightLabel: 'registrations by year',
      peakText: `${currentYear}: ${counts[currentYear] || 0} enrolled`,
      points,
    }
  }

  // Default: last 6 months ending at current month
  const buckets = []
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    buckets.push({
      year: d.getFullYear(),
      month: d.getMonth(),
      label: MONTH_LABELS[d.getMonth()],
      value: 0,
    })
  }

  students.forEach((s) => {
    const created = new Date(s.createdAt)
    if (Number.isNaN(created.getTime())) return
    const target = buckets.find(
      (b) => b.year === created.getFullYear() && b.month === created.getMonth()
    )
    if (target) target.value += 1
  })

  const peak = buckets.reduce(
    (best, cur) => (cur.value > best.value ? cur : best),
    buckets[0]
  )

  return {
    highlightLabel: 'recent 6-month registrations',
    peakText: `Peak: ${peak.label} (${peak.value})`,
    points: buckets.map(({ label, value }) => ({ label, value })),
  }
}

export function EnrollmentChart({ students = [], totalStudents = 0 }) {
  const [period, setPeriod] = useState('month')
  const [activeIdx, setActiveIdx] = useState(null)

  const series = useMemo(
    () => buildSeriesFromStudents(students, period),
    [students, period]
  )

  const chartGeometry = useMemo(() => {
    const xStart = 52
    const xEnd = 612
    const yTop = 28
    const yBottom = 196
    const pts = series.points
    const rawMax = Math.max(...pts.map((p) => p.value), 0)
    const maxY = Math.max(4, Math.ceil(rawMax * 1.25))
    const step = pts.length > 1 ? (xEnd - xStart) / (pts.length - 1) : 0

    const mapped = pts.map((pt, idx) => {
      const x = xStart + idx * step
      const ratio = maxY > 0 ? Math.min(1, Math.max(0, pt.value / maxY)) : 0
      const y = yBottom - ratio * (yBottom - yTop)
      return { ...pt, x, y }
    })

    const linePath = mapped
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ')
    const areaPath = `${linePath} L${mapped[mapped.length - 1].x.toFixed(1)},${yBottom} L${mapped[0].x.toFixed(1)},${yBottom} Z`
    const defaultIdx = mapped.length - 1
    const selectedIdx =
      activeIdx !== null && activeIdx < mapped.length ? activeIdx : defaultIdx

    const yTicks = [
      String(maxY),
      String(Math.round(maxY * 0.75)),
      String(Math.round(maxY * 0.5)),
      String(Math.round(maxY * 0.25)),
    ]

    return {
      mapped,
      linePath,
      areaPath,
      selected: mapped[selectedIdx],
      selectedIdx,
      yTicks,
    }
  }, [series.points, activeIdx])

  const tooltipX = Math.min(Math.max(chartGeometry.selected.x - 48, 44), 516)

  return (
    <Card className="flex h-full flex-col justify-between rounded-[16px] border border-border bg-card p-5 sm:p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
      <div className="mb-5 flex flex-col gap-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
        <div className="min-w-0">
          <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
            Student Enrollment Overview
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Registrations recorded across academic courses
          </p>
        </div>

        <Tabs
          value={period}
          onValueChange={(next) => {
            setPeriod(next)
            setActiveIdx(null)
          }}
        >
          <TabsList className="h-auto rounded-[10px] border border-border bg-background p-1">
            <TabsTrigger
              value="week"
              className="rounded-[6px] px-2.5 py-1 text-[12px] font-medium data-active:border data-active:border-border data-active:bg-card data-active:text-foreground cursor-pointer"
            >
              This Week
            </TabsTrigger>
            <TabsTrigger
              value="month"
              className="rounded-[6px] px-2.5 py-1 text-[12px] font-medium data-active:border data-active:border-border data-active:bg-card data-active:text-foreground cursor-pointer"
            >
              Last 6 Months
            </TabsTrigger>
            <TabsTrigger
              value="year"
              className="rounded-[6px] px-2.5 py-1 text-[12px] font-medium data-active:border data-active:border-border data-active:bg-card data-active:text-foreground cursor-pointer"
            >
              By Year
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-baseline gap-2.5">
          <span className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground tabular-nums">
            {formatNumber(chartGeometry.selected.value)}
          </span>
          <span className="text-[12px] font-medium text-muted-foreground">
            {chartGeometry.selected.label} · {series.highlightLabel} ({formatNumber(totalStudents)} total)
          </span>
        </div>
        <div className="flex items-center gap-4 text-[12px] font-medium">
          <span className="inline-flex items-center gap-1.5 text-[#003907]">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            Registrations
          </span>
          <span className="hidden sm:inline text-muted-foreground tabular-nums">
            {series.peakText}
          </span>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox="0 0 640 236"
          className="h-56 w-full sm:h-64 overflow-visible"
          role="img"
          aria-label="Student enrollment trend chart"
        >
          <defs>
            <linearGradient id="educloudAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3EA03F" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#3EA03F" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[24, 80, 136].map((y) => (
            <line
              key={y}
              x1="42"
              y1={y}
              x2="620"
              y2={y}
              stroke="#EAF0EB"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          ))}
          <line x1="42" y1="196" x2="620" y2="196" stroke="#EAF0EB" strokeWidth="1" />

          {chartGeometry.yTicks.map((tick, idx) => (
            <text
              key={`${tick}-${idx}`}
              x="34"
              y={28 + idx * 56}
              textAnchor="end"
              fill="#5A605A"
              fontSize="11"
            >
              {tick}
            </text>
          ))}

          <path d={chartGeometry.areaPath} fill="url(#educloudAreaGrad)" />
          <path
            d={chartGeometry.linePath}
            fill="none"
            stroke="#3EA03F"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <line
            x1={chartGeometry.selected.x}
            y1={chartGeometry.selected.y}
            x2={chartGeometry.selected.x}
            y2="196"
            stroke="#74B876"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />

          <g transform={`translate(${tooltipX}, ${Math.max(4, chartGeometry.selected.y - 38)})`}>
            <rect width="98" height="26" rx="6" fill="#0D170F" />
            <text
              x="49"
              y="17"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="600"
            >
              {chartGeometry.selected.label}: {formatNumber(chartGeometry.selected.value)}
            </text>
          </g>

          {chartGeometry.mapped.map((pt, idx) => {
            const isSelected = idx === chartGeometry.selectedIdx
            return (
              <g
                key={pt.label}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
              >
                <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 5.5 : 3.5}
                  fill="#FFFFFF"
                  stroke="#3EA03F"
                  strokeWidth={isSelected ? 2.5 : 1.75}
                />
                <text
                  x={pt.x}
                  y="218"
                  textAnchor="middle"
                  fill={isSelected ? '#0D170F' : '#5A605A'}
                  fontSize="11"
                  fontWeight={isSelected ? '600' : '400'}
                >
                  {pt.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </Card>
  )
}
