import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({
  title,
  value,
  subtitle,
  badge,
  icon: Icon,
  to,
  badgeTone = 'success',
}) {
  const badgeClasses = {
    success: 'bg-success-container text-[#003907]',
    neutral: 'bg-secondary text-muted-foreground',
    primary: 'bg-primary-container text-on-primary-container',
  }[badgeTone]

  const content = (
    <Card
      className={cn(
        'flex h-full flex-col justify-between gap-3 rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] transition-colors duration-150',
        to ? 'hover:border-primary cursor-pointer' : 'hover:border-outline-strong'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[14px] font-medium text-muted-foreground">{title}</span>
        {Icon && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-border bg-background text-primary">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className="text-[28px] leading-9 font-semibold tracking-[-0.4px] text-foreground tabular-nums">
          {value}
        </p>
        {badge && (
          <span
            className={cn(
              'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium tabular-nums',
              badgeClasses
            )}
          >
            {badge}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="text-[12px] font-medium text-muted-foreground">{subtitle}</p>
      )}
    </Card>
  )

  if (to) {
    return (
      <Link to={to} className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[16px]">
        {content}
      </Link>
    )
  }

  return content
}
