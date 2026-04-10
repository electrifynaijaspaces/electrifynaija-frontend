import { cn } from '../../lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'blue' | 'lime' | 'yellow' | 'green' | 'red' | 'gray'
  size?: 'sm' | 'md'
}

export function Badge({ children, variant = 'blue', size = 'sm' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium rounded-full',
        {
          'px-2 py-0.5 text-xs': size === 'sm',
          'px-3 py-1 text-sm': size === 'md',
        },
        {
          'bg-brand-blue/15 text-brand-blue border border-brand-blue/20': variant === 'blue',
          'bg-brand-lime/15 text-brand-lime border border-brand-lime/20': variant === 'lime',
          'bg-brand-yellow/15 text-brand-yellow border border-brand-yellow/20': variant === 'yellow',
          'bg-green-500/15 text-green-400 border border-green-500/20': variant === 'green',
          'bg-red-500/15 text-red-400 border border-red-500/20': variant === 'red',
          'bg-white/10 text-white/60 border border-white/10': variant === 'gray',
        }
      )}
    >
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    CREATED: { label: 'Order Placed', variant: 'yellow' },
    ASSEMBLED: { label: 'Assembled', variant: 'blue' },
    SCHEDULED: { label: 'Scheduled', variant: 'lime' },
    COMPLETED: { label: 'Completed', variant: 'green' },
    PENDING: { label: 'Pending', variant: 'yellow' },
    SUCCESS: { label: 'Paid', variant: 'green' },
    FAILED: { label: 'Failed', variant: 'red' },
    CONFIRMED: { label: 'Confirmed', variant: 'blue' },
    OUTRIGHT: { label: 'Outright', variant: 'blue' },
    INSTALLMENT: { label: 'Installment', variant: 'lime' },
  }
  const config = map[status] ?? { label: status, variant: 'gray' as const }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
