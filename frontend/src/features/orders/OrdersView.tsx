import { Package, RefreshCw, TriangleAlert } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/EmptyState'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import type { OrderSummary, Page } from '@/types/api'
import { ordersMessages, type StatusFilter } from './filters'
import { OrderCardList, OrderCardListSkeleton } from './OrderCardList'
import { OrdersPagination, OrdersPaginationSkeleton } from './OrdersPagination'
import { OrdersTable, OrdersTableSkeleton } from './OrdersTable'
import { StatusFilterSelect } from './StatusFilterSelect'

export interface OrdersViewProps {
  status: StatusFilter
  onStatusChange: (s: StatusFilter) => void
  /** Trang hiển thị, bắt đầu từ 1 (API bắt đầu từ 0). */
  page: number
  onPageChange: (page: number) => void
  data?: Page<OrderSummary>
  loading?: boolean
  /** Lỗi lần tải đầu (chưa có dữ liệu): Alert đỏ + "Thử lại" trong thẻ. */
  error?: string | null
  onRetry?: () => void
  retrying?: boolean
  /** Trang có đơn PENDING, đang tự làm mới mỗi 3 giây. */
  polling?: boolean
  /** Tự làm mới lỗi 3 lần liên tiếp. */
  pollFailed?: boolean
  /** Câu đọc cho trình đọc màn hình khi một đơn đổi trạng thái. */
  announcement?: string
}

/** /orders (trình bày, nhận props): tiêu đề + lọc trạng thái, thẻ chứa bảng (≥ 768px) hoặc danh sách thẻ, phân trang. */
export function OrdersView({
  status,
  onStatusChange,
  page,
  onPageChange,
  data,
  loading = false,
  error,
  onRetry,
  retrying = false,
  polling = false,
  pollFailed = false,
  announcement = '',
}: OrdersViewProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const orders = data?.content ?? []
  const showData = !loading && !error && orders.length > 0

  function changePage(p: number) {
    onPageChange(p)
    // Đổi trang: đưa đầu bảng về tầm nhìn (dưới header sticky, nhờ scroll-margin).
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    cardRef.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }

  let body
  if (loading) {
    body = (
      <>
        <span className="sr-only">Đang tải danh sách đơn…</span>
        <div className="hidden md:block">
          <OrdersTableSkeleton />
        </div>
        <div className="md:hidden">
          <OrderCardListSkeleton />
        </div>
      </>
    )
  } else if (error) {
    body = (
      <div className="p-4 md:p-6">
        <ErrorAlert title={ordersMessages.loadFailed} message={error} onRetry={onRetry} retrying={retrying} />
      </div>
    )
  } else if (orders.length === 0) {
    body =
      status === 'ALL' ? (
        <EmptyState
          icon={Package}
          title={ordersMessages.empty}
          description={ordersMessages.emptyHint}
          action={
            <Button asChild className="mt-1">
              <Link to="/">{ordersMessages.shopNow}</Link>
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={Package}
          title={ordersMessages.emptyFiltered(status)}
          action={
            <Button type="button" variant="outline" className="mt-1" onClick={() => onStatusChange('ALL')}>
              {ordersMessages.showAll}
            </Button>
          }
        />
      )
  } else {
    body = (
      <>
        <div className="hidden md:block">
          <OrdersTable orders={orders} />
        </div>
        <div className="md:hidden">
          <OrderCardList orders={orders} />
        </div>
      </>
    )
  }

  return (
    <main id="main" className="mx-auto grid w-full max-w-(--fg-container) gap-4 px-4 py-6 md:gap-6 md:px-6 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 className="text-2xl font-bold md:text-3xl">{ordersMessages.title}</h1>
        <div className="flex w-full flex-wrap items-center justify-end gap-x-4 gap-y-2 sm:w-auto">
          {polling && showData && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground max-sm:order-last">
              <RefreshCw className="size-3.5" aria-hidden="true" />
              {ordersMessages.polling}
            </p>
          )}
          <StatusFilterSelect value={status} onValueChange={onStatusChange} className="max-sm:w-full" />
        </div>
      </div>

      {showData && pollFailed && (
        <Alert variant="warning" className="py-2">
          <TriangleAlert aria-hidden="true" />
          <AlertTitle className="font-medium">{ordersMessages.pollFailed}</AlertTitle>
        </Alert>
      )}

      <div
        ref={cardRef}
        aria-busy={loading || undefined}
        className="scroll-mt-[calc(var(--fg-header-h)+16px)] overflow-hidden rounded-lg border bg-card"
      >
        {body}
      </div>

      {loading ? (
        <OrdersPaginationSkeleton />
      ) : (
        showData &&
        data && (
          <OrdersPagination
            page={page}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            onPageChange={changePage}
          />
        )
      )}

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </main>
  )
}
