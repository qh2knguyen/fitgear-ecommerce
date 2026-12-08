import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AppHeader } from '@/components/AppHeader'
import { toApiError } from '@/lib/api'
import type { OrderSummary, Page } from '@/types/api'
import { clearSession, readSession } from '@/features/auth/session'
import { fetchMyOrders } from './api'
import { ordersMessages, ordersSearch, parsePage, parseStatus, type StatusFilter } from './filters'
import { OrdersView } from './OrdersView'
import { useStatusAnnouncements } from './useStatusAnnouncements'

/** Có đơn PENDING trên trang thì tự làm mới (pages/orders.md "Tự làm mới"). */
const POLL_MS = 3000
const POLL_FAILS_BEFORE_WARNING = 3

const hasPending = (data?: Page<OrderSummary>) => Boolean(data?.content.some((o) => o.status === 'PENDING'))

/**
 * /orders (CUSTOMER): `GET /orders?page=&size=&status=`, bộ lọc và trang đồng bộ URL (`/orders?status=PAID&page=2`,
 * trang trên URL bắt đầu từ 1). Chặn route theo role đầy đủ làm ở Prompt 8; tạm thời chưa đăng nhập thì về /login.
 */
export default function OrdersPage() {
  const session = readSession()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const status = parseStatus(params.get('status'))
  const page = parsePage(params.get('page'))
  const [pollFails, setPollFails] = useState({ key: '', dataAt: 0, errorAt: 0, count: 0 })

  useEffect(() => {
    document.title = `${ordersMessages.title} · FitGear`
  }, [])

  const query = useQuery({
    queryKey: ['orders', 'mine', status, page],
    queryFn: () => fetchMyOrders({ page: page - 1, status: status === 'ALL' ? undefined : status }),
    enabled: Boolean(session),
    retry: 1,
    // Giữ dữ liệu cũ khi làm mới (không hiện lại skeleton); hết PENDING thì dừng.
    refetchInterval: (q) => (hasPending(q.state.data) ? POLL_MS : false),
  })

  // Đếm lỗi liên tiếp khi tự làm mới; tải thành công hoặc đổi trang/bộ lọc là về 0.
  // Cập nhật state ngay lúc render khi mốc thời gian của query đổi (React: "adjusting state when a prop changes").
  const key = `${status}:${page}`
  if (pollFails.key !== key || pollFails.dataAt !== query.dataUpdatedAt || pollFails.errorAt !== query.errorUpdatedAt) {
    const reset = pollFails.key !== key || pollFails.dataAt !== query.dataUpdatedAt
    setPollFails({
      key,
      dataAt: query.dataUpdatedAt,
      errorAt: query.errorUpdatedAt,
      count: reset ? 0 : pollFails.count + 1,
    })
  }

  const announcement = useStatusAnnouncements(query.data?.content, key)

  const apiError = query.error ? toApiError(query.error) : null
  useEffect(() => {
    if (apiError?.status === 401) {
      clearSession()
      navigate('/login?reason=expired', { replace: true })
    }
  }, [apiError?.status, navigate])

  // `?page=9` vượt quá số trang (đơn ít đi, gõ tay URL): về trang cuối.
  const totalPages = query.data?.totalPages ?? 0
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setParams(ordersSearch(status, totalPages), { replace: true })
  }, [totalPages, page, status, setParams])

  if (!session) return <Navigate to="/login" replace />

  const setFilter = (s: StatusFilter) => setParams(ordersSearch(s, 1))
  const setPage = (p: number) => setParams(ordersSearch(status, p))

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader
        user={session.user}
        onLogout={() => {
          clearSession()
          navigate('/login', { replace: true })
        }}
      />
      <OrdersView
        status={status}
        onStatusChange={setFilter}
        page={page}
        onPageChange={setPage}
        data={query.data}
        loading={query.isPending}
        // Đã có dữ liệu mà làm mới lỗi: giữ bảng, chỉ cảnh báo khi lỗi liên tiếp.
        error={query.data ? null : (apiError?.message ?? null)}
        onRetry={() => query.refetch()}
        retrying={query.isFetching}
        polling={hasPending(query.data)}
        pollFailed={pollFails.count >= POLL_FAILS_BEFORE_WARNING}
        announcement={announcement}
      />
    </div>
  )
}
