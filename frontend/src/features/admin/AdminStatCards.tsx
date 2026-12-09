import { Ban, CircleCheck, CircleX, ClipboardList, LoaderCircle, type LucideIcon } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import type { StatusFilter } from '@/features/orders/filters'
import { formatCount } from '@/lib/format'
import { orderStatusLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import { adminMessages, type AdminStats } from './filters'

interface CardDef {
  filter: StatusFilter
  label: string
  /** Mã trạng thái của API, hiện mono nhỏ cạnh con số (giống Select "Trạng thái"). */
  code?: string
  icon: LucideIcon
  /** Ô icon mang màu trạng thái; con số giữ màu chữ chính (pages/admin-orders.md). */
  tone: string
}

const cards: CardDef[] = [
  { filter: 'ALL', label: 'Tổng', icon: ClipboardList, tone: 'border-border-strong bg-muted text-muted-foreground' },
  {
    filter: 'PENDING',
    label: orderStatusLabels.PENDING,
    code: 'PENDING',
    icon: LoaderCircle,
    tone: 'border-status-pending-border bg-status-pending text-status-pending-foreground',
  },
  {
    filter: 'PAID',
    label: orderStatusLabels.PAID,
    code: 'PAID',
    icon: CircleCheck,
    tone: 'border-status-paid-border bg-status-paid text-status-paid-foreground',
  },
  {
    filter: 'FAILED',
    label: orderStatusLabels.FAILED,
    code: 'FAILED',
    icon: CircleX,
    tone: 'border-status-failed-border bg-status-failed text-status-failed-foreground',
  },
  {
    filter: 'CANCELLED',
    label: orderStatusLabels.CANCELLED,
    code: 'CANCELLED',
    icon: Ban,
    tone: 'border-status-cancelled-border bg-status-cancelled text-status-cancelled-foreground',
  },
]

const countOf = (stats: AdminStats, f: StatusFilter) => (f === 'ALL' ? stats.total : stats[f])

/**
 * 5 thẻ thống kê (pages/admin-orders.md): mỗi thẻ là nút bật/tắt lọc bảng theo trạng thái, "Tổng" = bỏ lọc trạng thái.
 * Lưới 2 cột (< 768px, "Tổng" chiếm cả hàng) · 3 cột (768–1023px) · 5 cột (≥ 1024px).
 */
export function AdminStatCards({
  stats,
  loading = false,
  error = false,
  active,
  onSelect,
}: {
  stats?: AdminStats
  loading?: boolean
  /** Không tải được: con số thành "—". */
  error?: boolean
  active: StatusFilter
  onSelect: (f: StatusFilter) => void
}) {
  return (
    <section aria-label="Thống kê đơn hàng toàn hệ thống" aria-busy={loading || undefined}>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
        {cards.map(({ filter, label, code, icon: Icon, tone }) => {
          const value = !loading && !error && stats ? countOf(stats, filter) : undefined
          const spoken = loading ? 'đang tải' : value === undefined ? adminMessages.statsFailed.toLowerCase() : `${formatCount(value)} đơn`
          return (
            <li key={filter} className={cn(filter === 'ALL' && 'col-span-2 md:col-span-1')}>
              <button
                type="button"
                aria-pressed={active === filter}
                aria-label={`${label}: ${spoken}. Lọc bảng theo ${filter === 'ALL' ? 'tất cả trạng thái' : label}`}
                onClick={() => onSelect(filter)}
                className={cn(
                  'grid h-22 w-full cursor-pointer content-between rounded-lg border bg-card p-4 text-left',
                  'transition-colors duration-(--fg-duration-fast) ease-out hover:bg-surface-hover',
                  'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring',
                  // Thẻ đang lọc: viền 2px chữ chính (viền 1px + ring 1px phía trong, không làm xê dịch bố cục).
                  'aria-pressed:border-foreground aria-pressed:ring-1 aria-pressed:ring-foreground aria-pressed:ring-inset',
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-sm border', tone)}>
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="truncate text-xs font-semibold tracking-[.04em] text-muted-foreground uppercase">{label}</span>
                </span>
                <span className="flex items-end justify-between gap-2">
                  {loading ? (
                    <Skeleton className="h-7 w-10 bg-skeleton" />
                  ) : (
                    <span
                      className="font-display text-3xl leading-none font-bold text-foreground tabular-nums"
                      title={value === undefined ? adminMessages.statsFailed : undefined}
                    >
                      {value === undefined ? '—' : formatCount(value)}
                    </span>
                  )}
                  {code && <span className="pb-0.5 font-mono text-xs text-muted-foreground max-sm:hidden">{code}</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
