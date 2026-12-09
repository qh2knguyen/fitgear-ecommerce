import { ChevronRight } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Money } from '@/components/Money'
import { OrderStatusBadge } from '@/components/OrderStatusBadge'
import { ShortId } from '@/components/ShortId'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { orderHref } from '@/features/orders/filters'
import { formatDateTime, shortId } from '@/lib/format'
import { paymentMethodLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { OrderSummary } from '@/types/api'

/** Tiêu đề cột: nền muted, 12px 600 HOA, giãn chữ .04em (MASTER mục 6 "Bảng đơn"). */
const headClass = 'h-10 bg-muted px-3 text-xs font-semibold tracking-[.04em] text-muted-foreground uppercase'
/** Dòng 40px (pages/admin-orders.md). */
const cellClass = 'h-10 px-3 py-1'
/**
 * Dưới 768px bảng cuộn ngang, cột Mã đơn dính bên trái (nền đặc để chữ cột khác không lộ qua).
 * Nền theo dòng khi hover/focus để cả dòng vẫn sáng đều.
 */
const stickyClass =
  'max-md:sticky max-md:left-0 max-md:z-10 max-md:bg-card max-md:group-hover:bg-muted max-md:group-has-[a:focus-visible]:bg-muted'

function Head() {
  return (
    <TableHeader>
      <TableRow className="hover:bg-transparent">
        <TableHead className={cn(headClass, 'max-md:sticky max-md:left-0 max-md:z-10')}>Mã đơn</TableHead>
        <TableHead className={headClass}>User ID</TableHead>
        <TableHead className={headClass}>Ngày tạo</TableHead>
        <TableHead className={cn(headClass, 'text-right')}>Số sản phẩm</TableHead>
        <TableHead className={headClass}>Phương thức</TableHead>
        <TableHead className={cn(headClass, 'text-right')}>Tổng tiền</TableHead>
        <TableHead className={headClass}>Trạng thái</TableHead>
        <TableHead className={cn(headClass, 'w-px')}>
          <span className="sr-only">Mở chi tiết</span>
        </TableHead>
      </TableRow>
    </TableHeader>
  )
}

/**
 * Bảng đơn của mọi người (pages/admin-orders.md). Cả dòng bấm được (hover nền muted, rõ hơn bảng của khách);
 * với bàn phím, mã đơn là `<a>` thật (một điểm dừng Tab mỗi dòng, dòng sáng lên khi link được focus).
 * Không có email/tên người mua vì API chỉ trả `userId`; không có thao tác sửa/xoá.
 */
export function AdminOrdersTable({ orders }: { orders: OrderSummary[] }) {
  const navigate = useNavigate()
  const location = useLocation()
  // Trang chi tiết dùng `from` cho link "Quay lại" (giữ bộ lọc và trang).
  const state = { from: location.pathname + location.search }

  function onRowClick(e: MouseEvent<HTMLTableRowElement>, href: string) {
    // Bấm vào link mã đơn hay nút sao chép User ID: để phần tử đó tự xử lý.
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
              className="group cursor-pointer duration-(--fg-duration-fast) hover:bg-muted has-[a:focus-visible]:bg-muted"
            >
              <TableCell className={cn(cellClass, stickyClass)}>
                <Link
                  to={href}
                  state={state}
                  title={o.id}
                  aria-label={`Đơn ${shortId(o.id)}`}
                  className="inline-flex min-h-6 items-center rounded-sm font-mono text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {shortId(o.id)}
                </Link>
              </TableCell>
              <TableCell className={cn(cellClass, 'text-muted-foreground')}>
                <ShortId id={o.userId} />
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
              <TableCell className={cn(cellClass, 'pl-0 text-right')}>
                <ChevronRight className="ml-auto size-4 text-icon-muted" aria-hidden="true" />
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

/** 10 dòng skeleton cao 40px, độ rộng khớp từng cột (pages/admin-orders.md "Đang tải"). */
export function AdminOrdersTableSkeleton({ rows = 10 }: { rows?: number }) {
  const widths = ['w-20', 'w-24', 'w-28', 'ml-auto w-6', 'w-24', 'ml-auto w-24']
  return (
    <Table>
      <Head />
      <TableBody>
        {Array.from({ length: rows }, (_, i) => (
          <TableRow key={i} className="hover:bg-transparent">
            {widths.map((w, j) => (
              <TableCell key={j} className={cellClass}>
                <Skeleton className={cn('h-4 bg-skeleton', w)} />
              </TableCell>
            ))}
            <TableCell className={cellClass}>
              <Skeleton className="h-6 w-28 rounded-full bg-skeleton" />
            </TableCell>
            <TableCell className={cn(cellClass, 'pl-0')}>
              <Skeleton className="ml-auto size-4 bg-skeleton" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
