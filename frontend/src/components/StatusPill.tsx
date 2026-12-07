import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type StatusTone = 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded'

const toneClasses: Record<StatusTone, string> = {
  pending: 'border-status-pending-border bg-status-pending text-status-pending-foreground',
  paid: 'border-status-paid-border bg-status-paid text-status-paid-foreground',
  failed: 'border-status-failed-border bg-status-failed text-status-failed-foreground',
  cancelled: 'border-status-cancelled-border bg-status-cancelled text-status-cancelled-foreground',
  refunded: 'border-status-refunded-border bg-status-refunded text-status-refunded-foreground',
}

/** Tag trạng thái dạng pill: nền nhạt + chữ đậm màu + icon + chữ (MASTER.md mục 2.3). */
export function StatusPill({
  tone,
  icon: Icon,
  label,
  spin = false,
  className,
}: {
  tone: StatusTone
  icon: LucideIcon
  label: string
  spin?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-full border px-2 text-xs leading-none font-semibold whitespace-nowrap',
        toneClasses[tone],
        className,
      )}
    >
      <Icon className={cn('size-3.5 shrink-0', spin && 'animate-spin')} aria-hidden="true" />
      {label}
    </span>
  )
}
