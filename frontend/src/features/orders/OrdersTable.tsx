import { ChevronRight } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Money } from '@/components/Money'
import { OrderStatusBadge } from '@/components/OrderStatusBadge'
import { ShortId } from '@/components/ShortId'
import { buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDateTime, shortId } from '@/lib/format'
import { paymentMethodLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { OrderSummary } from '@/types/api'
import { orderHref } from './filters'

/** Tiêu đề cột: nền muted, 12px 600 HOA, giãn chữ .04em (MASTER mục 6 "Bảng đơn"). */
const headClass = 'h-10 bg-muted px-3 text-xs font-semibold tracking-[.04em] text-muted-foreground uppercase'
/**
 * Dòng 40px (pages/orders.md, dày hơn MASTER). Nút "Xem" cao 32px nên padding dọc ô là 4px thay vì 8px,
 * nếu không dòng thành 48px.
 */
const cellClass = 'h-10 px-3 py-1'

function Head() {
  return (
    <TableHeader>
      <TableRow className="hover:bg-transparent">
        <TableHead className={headClass}>Mã đơn</TableHead>
        <TableHead className={headClass}>Ngày tạo</TableHead>
        <TableHead className={cn(headClass, 'text-right')}>Số sản phẩm</TableHead>
        <TableHead className={headClass}>Phương thức</TableHead>
        <TableHead className={cn(headClass, 'text-right')}>Tổng tiền</TableHead>
        <TableHead className={headClass}>Trạng thái</TableHead>
        <TableHead className={cn(headClass, 'w-px')}>
          <span className="sr-only">Thao tác</span>
        </TableHead>
      </TableRow>
    </TableHeader>
  )
}

/**
 * Bảng đơn (≥ 768px). Cả dòng bấm được bằng chuột; với bàn phím, link "Xem" ở cuối dòng là điểm dừng Tab
 * (một điểm dừng mỗi dòng, dòng sáng lên khi link được focus). Ctrl/⌘ + bấm hoặc bấm chuột giữa mở tab mới như link thật.
 */
export function OrdersTable({ orders }: { orders: OrderSummary[] }) {
  const navigate = useNavigate()
  const location = useLocation()
  // Trang chi tiết dùng `from` cho link "Quay lại" (giữ bộ lọc và trang).
  const state = { from: location.pathname + location.search }

  function onRowClick(e: MouseEvent<HTMLTableRowElement>, href: string) {
    // Bấm vào link "Xem" hay nút sao chép mã: để phần tử đó tự xử lý.
    if ((e.target as HTMLElement).closest('a, button')) return
    // Đang bôi đen để chép ngày giờ, số tiền: không điều hướng.
    if (window.getSelection()?.toString()) return
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      window.open(href, '_blank', 'noopener')
      return
    }
    navigate(href, { state })
  }

  return (
    <Table className="tabular-nums">
      <Head />
      <TableBody>
        {orders.map((o) => {
          const href = orderHref(o.id)
          return (
            <TableRow
              key={o.id}
              onClick={(e) => onRowClick(e, href)}
              onAuxClick={(e) => {
                if (e.button === 1 && !(e.target as HTMLElement).closest('a, button')) window.open(href, '_blank', 'noopener')
              }}
              className="cursor-pointer duration-(--fg-duration-fast) hover:bg-surface-hover has-[a:focus-visible]:bg-surface-hover"
            >
              <TableCell className={cellClass}>
                <ShortId id={o.id} />
              </TableCell>
              <TableCell className={cn(cellClass, 'text-muted-foreground')}>
                <time dateTime={o.createdAt}>{formatDateTime(o.createdAt)}</time>
              </TableCell>
              <TableCell className={cn(cellClass, 'text-right')}>{o.itemCount}</TableCell>
              <TableCell className={cellClass}>{paymentMethodLabels[o.paymentMethod]}</TableCell>
              <TableCell className={cn(cellClass, 'text-right font-semibold')}>
                <Money amount={o.totalAmount} />
              </TableCell>
              <TableCell className={cellClass}>
                <OrderStatusBadge status={o.status} />
              </TableCell>
              <TableCell className={cn(cellClass, 'text-right')}>
                <Link
                  to={href}
                  state={state}
                  aria-label={`Xem đơn ${shortId(o.id)}`}
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-8 pr-2')}
                >
                  Xem
                  <ChevronRight aria-hidden="true" />
                </Link>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

/** 5 dòng skeleton cao 40px, độ rộng khớp từng cột (pages/orders.md "Đang tải"). */
export function OrdersTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Table>
      <Head />
      <TableBody>
        {Array.from({ length: rows }, (_, i) => (
          <TableRow key={i} className="hover:bg-transparent">
            <TableCell className={cellClass}>
              <Skeleton className="h-4 w-24 bg-skeleton" />
            </TableCell>
            <TableCell className={cellClass}>
              <Skeleton className="h-4 w-28 bg-skeleton" />
            </TableCell>
            <TableCell className={cellClass}>
              <Skeleton className="ml-auto h-4 w-6 bg-skeleton" />
            </TableCell>
            <TableCell className={cellClass}>
              <Skeleton className="h-4 w-24 bg-skeleton" />
            </TableCell>
            <TableCell className={cellClass}>
              <Skeleton className="ml-auto h-4 w-24 bg-skeleton" />
            </TableCell>
            <TableCell className={cellClass}>
              <Skeleton className="h-6 w-28 rounded-full bg-skeleton" />
            </TableCell>
            <TableCell className={cellClass}>
              <Skeleton className="ml-auto h-8 w-16 bg-skeleton" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
