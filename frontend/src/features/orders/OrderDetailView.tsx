import { Ban, ChevronLeft, CircleX, PackageX } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/EmptyState'
import { ErrorAlert } from '@/components/ErrorAlert'
import { OrderStatusBadge } from '@/components/OrderStatusBadge'
import { ShortId } from '@/components/ShortId'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { OrderDetail } from '@/types/api'
import { CancelOrderDialog } from './CancelOrderDialog'
import { canCancel, detailMessages, orderSteps } from './detail'
import { OrderItemsCard, type ProductLookup } from './OrderItemsCard'
import { OrderProgress } from './OrderProgress'
import { PaymentCard } from './PaymentCard'

export interface OrderDetailViewProps {
  order?: OrderDetail
  loading?: boolean
  /** 404 (hoặc 403: đơn của người khác) → trạng thái rỗng. */
  notFound?: boolean
  /** Lỗi khác khi tải lần đầu. */
  error?: string | null
  onRetry?: () => void
  retrying?: boolean
  /** Ảnh + danh mục theo productId, để hiện ảnh nhỏ trong bảng sản phẩm. */
  products?: ProductLookup
  /** Nơi link "Quay lại" về (giữ bộ lọc/trang của danh sách). */
  backTo?: string
  cancel: {
    open: boolean
    onOpenChange: (open: boolean) => void
    onConfirm: (reason?: string) => void
    submitting?: boolean
    error?: string | null
  }
  /** Câu cho vùng aria-live khi trạng thái đổi trong lúc tự làm mới. */
  announcement?: string
}

/** `srHeading`: trạng thái không có tiêu đề hiển thị (đang tải, lỗi) vẫn có h1 cho trình đọc màn hình. */
function Shell({ backTo, srHeading, children }: { backTo: string; srHeading?: string; children: ReactNode }) {
  return (
    <main id="main" className="mx-auto grid w-full max-w-240 gap-6 px-4 py-6 md:px-6 md:py-8">
      <Link
        to={backTo}
        className="inline-flex min-h-6 w-fit items-center gap-1 rounded-sm text-sm font-medium text-muted-foreground transition-colors duration-(--fg-duration-fast) ease-out hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        {detailMessages.back}
      </Link>
      {srHeading && <h1 className="sr-only">{srHeading}</h1>}
      {children}
    </main>
  )
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-6">
      <span className="sr-only">Đang tải đơn hàng…</span>
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-9 w-64 bg-skeleton" />
          <Skeleton className="h-6 w-28 rounded-full bg-skeleton" />
        </div>
        <Skeleton className="h-4 w-56 bg-skeleton" />
      </div>
      <div className="grid gap-6 rounded-lg border bg-card p-4 sm:grid-cols-3 md:p-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 sm:flex-col">
            <Skeleton className="size-8 rounded-full bg-skeleton" />
            <Skeleton className="h-4 w-24 bg-skeleton" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-4 rounded-lg border bg-card p-4 md:p-6 lg:col-span-2">
          <Skeleton className="h-6 w-28 bg-skeleton" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-10 bg-skeleton" />
              <Skeleton className="h-4 flex-1 bg-skeleton" />
              <Skeleton className="h-4 w-20 bg-skeleton" />
            </div>
          ))}
        </div>
        <div className="grid content-start gap-4 rounded-lg border bg-card p-4 md:p-6">
          <Skeleton className="h-6 w-28 bg-skeleton" />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-4 w-full bg-skeleton" />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * /orders/:id (trình bày, nhận props). Bố cục pages/order-detail.md: container 960px; Quay lại; tiêu đề + pill;
 * thẻ Tiến trình; ≥ 1024px Sản phẩm (2 cột) + Thanh toán (1 cột); hàng hành động "Hủy đơn" căn phải.
 */
export function OrderDetailView({
  order,
  loading = false,
  notFound = false,
  error,
  onRetry,
  retrying = false,
  products,
  backTo = '/orders',
  cancel,
  announcement = '',
}: OrderDetailViewProps) {
  if (loading) {
    return (
      <Shell backTo={backTo} srHeading={detailMessages.title}>
        <DetailSkeleton />
      </Shell>
    )
  }

  if (notFound || (!order && !error)) {
    return (
      <Shell backTo={backTo}>
        <div className="rounded-lg border bg-card">
          <EmptyState
            icon={PackageX}
            title={detailMessages.notFound}
            titleAs="h1"
            description={detailMessages.notFoundHint}
            action={
              <Button asChild variant="outline" className="mt-1">
                <Link to="/orders">{detailMessages.backToList}</Link>
              </Button>
            }
          />
        </div>
      </Shell>
    )
  }

  if (!order) {
    return (
      <Shell backTo={backTo} srHeading={detailMessages.title}>
        <ErrorAlert title={detailMessages.loadFailed} message={error ?? ''} onRetry={onRetry} retrying={retrying} />
      </Shell>
    )
  }

  const steps = orderSteps(order)

  return (
    <Shell backTo={backTo}>
      <header className="grid gap-1">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h1 className="text-2xl font-bold md:text-3xl">
            {detailMessages.title} <ShortId id={order.id} inheritSize className="align-baseline" />
          </h1>
          {/* Pill đổi khi tự làm mới; câu đầy đủ cho trình đọc màn hình ở vùng status cuối trang. */}
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground tabular-nums">{detailMessages.createdAt(order)}</p>
      </header>

      <section aria-label="Tiến trình" className="grid gap-4 rounded-lg border bg-card p-4 md:p-6">
        <OrderProgress steps={steps} />
        {order.status === 'FAILED' && (
          <Alert variant="error">
            <CircleX aria-hidden="true" />
            <AlertTitle className="font-medium">{detailMessages.failed(order.failureReason)}</AlertTitle>
          </Alert>
        )}
        {order.status === 'CANCELLED' && order.cancelReason && (
          <p className="text-sm text-muted-foreground">{detailMessages.cancelReason(order.cancelReason)}</p>
        )}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <OrderItemsCard items={order.items} total={order.totalAmount} products={products} />
        </div>
        <PaymentCard order={order} onRetry={onRetry} retrying={retrying} />
      </div>

      {canCancel(order) && (
        <div className="mt-2 flex justify-end">
          <Button type="button" variant="destructive-outline" onClick={() => cancel.onOpenChange(true)}>
            <Ban aria-hidden="true" />
            {detailMessages.cancel}
          </Button>
          <CancelOrderDialog
            order={order}
            open={cancel.open}
            onOpenChange={cancel.onOpenChange}
            onConfirm={cancel.onConfirm}
            submitting={cancel.submitting}
            error={cancel.error}
          />
        </div>
      )}

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </Shell>
  )
}
