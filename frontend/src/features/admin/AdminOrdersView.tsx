import { Package, RefreshCw, SearchX, TriangleAlert } from 'lucide-react'
import { useRef } from 'react'
import { EmptyState } from '@/components/EmptyState'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { OrdersPagination, OrdersPaginationSkeleton } from '@/features/orders/OrdersPagination'
import type { OrderSummary, Page } from '@/types/api'
import { AdminFilterBar } from './AdminFilterBar'
import { AdminOrdersTable, AdminOrdersTableSkeleton } from './AdminOrdersTable'
import { AdminStatCards } from './AdminStatCards'
import { adminMessages, hasFilter, type AdminFilters, type AdminStats } from './filters'

export interface AdminOrdersViewProps {
  filters: AdminFilters
  onFiltersChange: (f: AdminFilters) => void
  /** Trang hiển thị, bắt đầu từ 1 (API bắt đầu từ 0). */
  page: number
  onPageChange: (page: number) => void
  data?: Page<OrderSummary>
  loading?: boolean
  /** Lỗi lần tải đầu (chưa có dữ liệu): Alert đỏ + "Thử lại" trong thẻ bảng. */
  error?: string | null
  onRetry?: () => void
  retrying?: boolean
  stats?: AdminStats
  statsLoading?: boolean
  statsError?: boolean
  /** Trang có đơn PENDING, bảng và thẻ thống kê tự làm mới mỗi 3 giây. */
  polling?: boolean
  /** Tự làm mới lỗi 3 lần liên tiếp. */
  pollFailed?: boolean
  /** Câu đọc cho trình đọc màn hình khi một đơn đổi trạng thái. */
  announcement?: string
}

/**
 * /admin/orders (trình bày, nhận props): tiêu đề → 5 thẻ thống kê → thẻ trắng chứa thanh lọc + bảng → phân trang
 * (pages/admin-orders.md). Không biểu đồ, không sửa/xoá đơn.
 */
export function AdminOrdersView({
  filters,
  onFiltersChange,
  page,
  onPageChange,
  data,
  loading = false,
  error,
  onRetry,
  retrying = false,
  stats,
  statsLoading = false,
  statsError = false,
  polling = false,
  pollFailed = false,
  announcement = '',
}: AdminOrdersViewProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const orders = data?.content ?? []
  const showData = !loading && !error && orders.length > 0
  const clearFilters = () => onFiltersChange({ status: 'ALL', userId: '' })

  function changePage(p: number) {
    onPageChange(p)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    cardRef.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }

  let body
  if (loading) {
    body = (
      <>
        <span className="sr-only">Đang tải danh sách đơn…</span>
        <AdminOrdersTableSkeleton />
      </>
    )
  } else if (error) {
    body = (
      <div className="p-4 md:p-6">
        <ErrorAlert title={adminMessages.loadFailed} message={error} onRetry={onRetry} retrying={retrying} />
      </div>
    )
  } else if (orders.length === 0) {
    body = hasFilter(filters) ? (
      <EmptyState
        icon={SearchX}
        title={adminMessages.emptyFiltered}
        action={
          <Button type="button" variant="outline" className="mt-1" onClick={clearFilters}>
            {adminMessages.clear}
          </Button>
        }
      />
    ) : (
      <EmptyState icon={Package} title={adminMessages.emptyAll} />
    )
  } else {
    body = <AdminOrdersTable orders={orders} />
  }

  return (
    <main id="main" className="mx-auto grid w-full max-w-(--fg-container) gap-4 px-4 py-6 md:gap-6 md:px-6 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">{adminMessages.title}</h1>
        {polling && showData && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <RefreshCw className="size-3.5" aria-hidden="true" />
            {adminMessages.polling}
          </p>
        )}
      </div>

      <AdminStatCards
        stats={stats}
        loading={statsLoading}
        error={statsError}
        active={filters.status}
        onSelect={(status) => onFiltersChange({ ...filters, status })}
      />

      {showData && pollFailed && (
        <Alert variant="warning" className="py-2">
          <TriangleAlert aria-hidden="true" />
          <AlertTitle className="font-medium">{adminMessages.pollFailed}</AlertTitle>
        </Alert>
      )}

      <div
        ref={cardRef}
        aria-busy={loading || undefined}
        className="scroll-mt-[calc(var(--fg-header-h)+16px)] overflow-hidden rounded-lg border bg-card"
      >
        <AdminFilterBar value={filters} onChange={onFiltersChange} />
        {body}
      </div>

      {loading ? (
        <OrdersPaginationSkeleton />
      ) : (
        showData &&
        data && (
          <OrdersPagination page={page} totalPages={data.totalPages} totalElements={data.totalElements} onPageChange={changePage} />
        )
      )}

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </main>
  )
}
