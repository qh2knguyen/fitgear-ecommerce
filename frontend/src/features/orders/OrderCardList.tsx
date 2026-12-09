import { ChevronRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Money } from '@/components/Money'
import { OrderStatusBadge } from '@/components/OrderStatusBadge'
import { ShortId } from '@/components/ShortId'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateTime } from '@/lib/format'
import { paymentMethodLabels } from '@/lib/labels'
import type { OrderSummary } from '@/types/api'
import { orderHref } from './filters'

/**
 * Danh sách thẻ (< 768px) thay cho bảng (pages/orders.md): mỗi đơn là một link cao ≥ 64px,
 * dòng 1 mã đơn + pill, dòng 2–3 ngày tạo, số sản phẩm · phương thức, tổng tiền bên phải.
 * Không có nút sao chép mã vì không được đặt nút trong link.
 */
export function OrderCardList({ orders }: { orders: OrderSummary[] }) {
  const location = useLocation()
  const state = { from: location.pathname + location.search }
  return (
    <ul className="divide-y" aria-label="Danh sách đơn">
      {orders.map((o) => (
        <li key={o.id}>
          <Link
            to={orderHref(o.id)}
            state={state}
            className="grid min-h-16 cursor-pointer grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors duration-(--fg-duration-fast) ease-out outline-none hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-muted"
          >
            <ShortId id={o.id} copyable={false} className="font-semibold" />
            <OrderStatusBadge status={o.status} className="justify-self-end" />
            <ChevronRight className="row-span-3 size-4 text-icon-muted" aria-hidden="true" />
            <span className="text-sm text-muted-foreground tabular-nums">
              <time dateTime={o.createdAt}>{formatDateTime(o.createdAt)}</time>
            </span>
            <Money amount={o.totalAmount} className="row-span-2 justify-self-end font-display text-lg font-semibold" />
            <span className="text-sm text-muted-foreground">
              <span className="tabular-nums">{o.itemCount}</span> sản phẩm · {paymentMethodLabels[o.paymentMethod]}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function OrderCardListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul className="divide-y">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3">
          <Skeleton className="h-4 w-20 bg-skeleton" />
          <Skeleton className="h-6 w-28 justify-self-end rounded-full bg-skeleton" />
          <Skeleton className="h-4 w-32 bg-skeleton" />
          <Skeleton className="h-5 w-24 justify-self-end bg-skeleton" />
        </li>
      ))}
    </ul>
  )
}
