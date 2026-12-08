import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import { toApiError } from '@/lib/api'
import { shortId } from '@/lib/format'
import type { OrderDetail } from '@/types/api'
import { clearSession, readSession } from '@/features/auth/session'
import { fetchProducts } from '@/features/shop/api'
import { cancelOrder, fetchOrder } from './api'
import { changeAnnouncement, detailMessages, mergeCancelled, shouldPoll } from './detail'
import type { ProductLookup } from './OrderItemsCard'
import { OrderDetailView } from './OrderDetailView'

/** Prompt 6: đơn PENDING (hoặc Payment chưa phản hồi, đang chờ hoàn tiền) tự làm mới mỗi 2 giây. */
const POLL_MS = 2000

const NOT_FOUND = new Set([403, 404])

/**
 * /orders/:id (CUSTOMER): `GET /orders/{id}` + hủy đơn `POST /orders/{id}/cancel`.
 * Chặn route theo role đầy đủ làm ở Prompt 8; tạm thời chưa đăng nhập thì về /login.
 */
export default function OrderDetailPage() {
  const { id = '' } = useParams()
  const session = readSession()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const backTo = (location.state as { from?: string } | null)?.from ?? '/orders'

  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [manualRetry, setManualRetry] = useState(false)

  const query = useQuery({
    queryKey: ['order', id],
    queryFn: () => fetchOrder(id),
    enabled: Boolean(session && id),
    // 403/404 không thử lại; lỗi khác thử lại một lần.
    retry: (count, err) => !NOT_FOUND.has(toApiError(err).status ?? 0) && toApiError(err).status !== 401 && count < 1,
    // Giữ dữ liệu cũ khi làm mới (không skeleton); đơn tới trạng thái cuối và có thông tin thanh toán thì dừng.
    refetchInterval: (q) => (shouldPoll(q.state.data) ? POLL_MS : false),
  })

  // Ảnh nhỏ trong bảng sản phẩm: dùng lại danh sách sản phẩm (thường đã có trong cache từ trang shop).
  const productsQuery = useQuery({
    queryKey: ['products', 'ALL'],
    queryFn: () => fetchProducts(),
    enabled: Boolean(session),
    staleTime: 5 * 60_000,
  })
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
  useEffect(() => {
    if (loadError?.status === 401) {
      clearSession()
      navigate('/login?reason=expired', { replace: true })
    }
  }, [loadError?.status, navigate])

  const cancel = useMutation({
    mutationFn: (reason?: string) => cancelOrder(id, reason),
    onSuccess: (res) => {
      queryClient.setQueryData<OrderDetail>(['order', id], (prev) => (prev ? mergeCancelled(prev, res) : prev))
      // Danh sách đơn đổi trạng thái; khoản hoàn tiền (Saga) tới sau, trang tự làm mới để thấy.
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['order', id] })
      setCancelOpen(false)
      toast.success(detailMessages.cancelled(res))
    },
    onError: (err) => {
      const e = toApiError(err)
      if (e.status === 401) {
        clearSession()
        navigate('/login?reason=expired', { replace: true })
        return
      }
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

  if (!session) return <Navigate to="/login" replace />

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader
        user={session.user}
        onLogout={() => {
          clearSession()
          navigate('/login', { replace: true })
        }}
      />
      <OrderDetailView
        order={query.data}
        loading={query.isPending}
        notFound={NOT_FOUND.has(loadError?.status ?? 0)}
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
