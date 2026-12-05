import { cn } from '@/lib/utils'

const STATUS_MAP = {
  active: {
    label: 'Active',
    wrapper: 'bg-success-container text-[#003907]',
    dot: 'bg-success',
  },
  inactive: {
    label: 'Inactive',
    wrapper: 'bg-secondary text-muted-foreground',
    dot: 'bg-muted-text',
  },
}

export function StatusBadge({ status = 'active', className }) {
  const config = STATUS_MAP[status] || STATUS_MAP.active
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap',
        config.wrapper,
        className
      )}
    >
      <span className={cn('size-1.5 rounded-full', config.dot)} aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  )
}
