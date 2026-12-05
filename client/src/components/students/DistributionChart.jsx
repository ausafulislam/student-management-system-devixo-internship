import { useMemo } from 'react'
import { Card } from '@/components/ui/card'
import { formatNumber } from '@/lib/formatters'

const SEGMENT_COLORS = ['#3EA03F', '#74B876', '#AFFBB0', '#424843', '#C2C8C0']

export function DistributionChart({ distribution = [], totalStudents = 0 }) {
  const segments = useMemo(() => {
    const top = distribution.slice(0, 4)
    const restCount = distribution
      .slice(4)
      .reduce((sum, item) => sum + item.count, 0)

    const sampledTotal = distribution.reduce((sum, item) => sum + item.count, 0)
    const denominator = sampledTotal || totalStudents

    const items =
      restCount > 0
        ? [
            ...top,
            {
              course: 'Other Programs',
              count: restCount,
              percentage: denominator
                ? Math.round((restCount / denominator) * 100)
                : 0,
            },
          ]
        : top

    const circumference = 2 * Math.PI * 58
    return items.reduce((acc, item, idx) => {
      const fraction = denominator > 0 ? item.count / denominator : 0
      const dashLength = fraction * circumference
      const previousOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0
      acc.push({
        ...item,
        color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
        dashArray: `${dashLength.toFixed(1)} ${circumference.toFixed(1)}`,
        dashOffset: (-previousOffset).toFixed(1),
        nextOffset: previousOffset + dashLength,
      })
      return acc
    }, [])
  }, [distribution, totalStudents])

  return (
    <Card className="flex h-full flex-col justify-between rounded-[16px] border border-border bg-card p-5 sm:p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
      <div className="mb-4">
        <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
          Student Distribution
        </h2>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          Enrollment share by academic program
        </p>
      </div>

      <div className="my-auto flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative flex size-44 shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 160 160"
            className="size-44 -rotate-90"
            role="img"
            aria-label="Student distribution by course donut chart"
          >
            <circle
              cx="80"
              cy="80"
              r="58"
              fill="none"
              stroke="#EAF0EB"
              strokeWidth="20"
            />
            {segments.map((seg) => (
              <circle
                key={seg.course}
                cx="80"
                cy="80"
                r="58"
                fill="none"
                stroke={seg.color}
                strokeWidth="20"
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground tabular-nums">
              {formatNumber(totalStudents)}
            </span>
            <span className="text-[12px] font-medium text-muted-foreground">
              Students
            </span>
          </div>
        </div>

        {segments.length === 0 ? (
          <p className="flex-1 text-center text-[13px] text-muted-foreground sm:text-left">
            No course enrollment data recorded yet.
          </p>
        ) : (
          <ul className="flex w-full flex-1 flex-col gap-3">
            {segments.map((seg) => (
              <li
                key={seg.course}
                className="flex items-center justify-between gap-2 text-[13px]"
              >
                <span className="flex min-w-0 items-center gap-2 text-foreground">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{seg.course}</span>
                </span>
                <span className="shrink-0 font-medium text-foreground tabular-nums">
                  {formatNumber(seg.count)}{' '}
                  <span className="font-normal text-muted-foreground">
                    ({seg.percentage}%)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
