import { useEffect, useMemo, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import { useAuth, useSession } from '@/features/auth/useAuth'
import { useProducts } from '@/features/shop/queries'
import { toApiError } from '@/lib/api'
import { shortId } from '@/lib/format'
import { hasRole } from '@/lib/session'
import type { OrderDetail } from '@/types/api'
import { changeAnnouncement, detailMessages } from './detail'
import type { ProductLookup } from './OrderItemsCard'
import { OrderDetailView } from './OrderDetailView'
import { NOT_FOUND_STATUSES, useCancelOrder, useOrder } from './queries'

/**
 * /orders/:id (chủ đơn hoặc ADMIN, route bọc RequireAuth): `GET /orders/{id}` + hủy đơn `POST /orders/{id}/cancel`.
 * Đơn PENDING tự làm mới mỗi 2 giây (useOrder); Payment không phản hồi → biến thể 5d trong thẻ Thanh toán.
 */
export default function OrderDetailPage() {
  const { id = '' } = useParams()
  const { user } = useSession()
  const { signOut } = useAuth()
  const location = useLocation()
  // Mở thẳng URL: khách về /orders, admin về /admin/orders (pages/order-detail.md).
  const backTo =
    (location.state as { from?: string } | null)?.from ?? (hasRole(user, 'ROLE_ADMIN') ? '/admin/orders' : '/orders')

  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [manualRetry, setManualRetry] = useState(false)

  const query = useOrder(id)

  // Ảnh nhỏ trong bảng sản phẩm: dùng lại danh sách sản phẩm (thường đã có trong cache từ trang shop).
  const productsQuery = useProducts('ALL', { staleTime: 5 * 60_000 })
  const products = useMemo<ProductLookup | undefined>(
    () => productsQuery.data && Object.fromEntries(productsQuery.data.map((p) => [p.id, { imageUrl: p.imageUrl, category: p.category }])),
    [productsQuery.data],
  )

  // Câu thông báo khi dữ liệu mới khác dữ liệu cũ (cập nhật state lúc render, không dùng effect).
  const [seen, setSeen] = useState<{ order?: OrderDetail; message: string }>({ message: '' })
  if (query.data !== seen.order) {
    const message = seen.order && query.data ? changeAnnouncement(seen.order, query.data) : null
    setSeen({ order: query.data, message: message ?? seen.message })
  }

  useEffect(() => {
    document.title = `${detailMessages.title} ${shortId(id)} · FitGear`
  }, [id])

  const loadError = query.error ? toApiError(query.error) : null

  const cancel = useCancelOrder(id, {
    onSuccess: (res) => {
      setCancelOpen(false)
      toast.success(detailMessages.cancelled(res))
    },
    onError: (err) => {
      const e = toApiError(err)
      if (e.status === 401) return // interceptor đã đăng xuất
      if (e.status === 409) {
        // INVALID_ORDER_STATE: đơn vừa đổi trạng thái (ví dụ thanh toán thất bại) → đóng hộp, báo, tải lại.
        setCancelOpen(false)
        toast.error(e.message)
        void query.refetch()
        return
      }
      setCancelError(e.message)
    },
  })

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={user} onLogout={() => signOut()} />
      <OrderDetailView
        order={query.data}
        loading={query.isPending}
        notFound={NOT_FOUND_STATUSES.has(loadError?.status ?? 0)}
        error={query.data ? null : (loadError?.message ?? null)}
        onRetry={() => {
          setManualRetry(true)
          void query.refetch().finally(() => setManualRetry(false))
        }}
        retrying={manualRetry}
        products={products}
        backTo={backTo}
        announcement={seen.message}
        cancel={{
          open: cancelOpen,
          onOpenChange: (open) => {
            setCancelOpen(open)
            setCancelError(null)
          },
          onConfirm: (reason) => {
            setCancelError(null)
            cancel.mutate(reason)
          },
          submitting: cancel.isPending,
          error: cancelError,
        }}
      />
    </div>
  )
}
