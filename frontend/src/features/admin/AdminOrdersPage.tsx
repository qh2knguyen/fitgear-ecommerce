import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AppHeader } from '@/components/AppHeader'
import { clearSession, readSession } from '@/features/auth/session'
import { ForbiddenPage } from '@/features/errors/pages'
import { useStatusAnnouncements } from '@/features/orders/useStatusAnnouncements'
import { toApiError } from '@/lib/api'
import type { OrderSummary, Page } from '@/types/api'
import { fetchAdminOrders, fetchAdminStats } from './api'
import { AdminOrdersView } from './AdminOrdersView'
import { adminMessages, adminOrdersSearch, parsePage, parseStatus, parseUserId, type AdminFilters } from './filters'

/** Có đơn PENDING trên trang thì bảng và thẻ thống kê tự làm mới (pages/admin-orders.md). */
const POLL_MS = 3000
const POLL_FAILS_BEFORE_WARNING = 3

const hasPending = (data?: Page<OrderSummary>) => Boolean(data?.content.some((o) => o.status === 'PENDING'))

/**
 * /admin/orders (ROLE_ADMIN): `GET /admin/orders?page=&size=&status=&userId=` + 5 thẻ thống kê.
 * Bộ lọc và trang đồng bộ URL (`/admin/orders?status=PAID&userId=…&page=2`, trang trên URL bắt đầu từ 1).
 * Chưa đăng nhập → /login; đăng nhập nhưng không phải ADMIN → trang 403 (chặn route đầy đủ làm ở Prompt 8).
 */
export default function AdminOrdersPage() {
  const session = readSession()
  const isAdmin = Boolean(session?.user.roles.includes('ROLE_ADMIN'))
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const filters: AdminFilters = { status: parseStatus(params.get('status')), userId: parseUserId(params.get('userId')) }
  const page = parsePage(params.get('page'))
  const [pollFails, setPollFails] = useState({ key: '', dataAt: 0, errorAt: 0, count: 0 })

  // Không phải ADMIN thì để trang 403 tự đặt tiêu đề tab (effect của cha chạy sau con).
  useEffect(() => {
    if (isAdmin) document.title = `${adminMessages.title} · FitGear`
  }, [isAdmin])

  const query = useQuery({
    queryKey: ['admin', 'orders', filters.status, filters.userId, page],
    queryFn: () =>
      fetchAdminOrders({
        page: page - 1,
        status: filters.status === 'ALL' ? undefined : filters.status,
        userId: filters.userId || undefined,
      }),
    enabled: isAdmin,
    retry: 1,
    // Giữ dữ liệu cũ khi làm mới (không hiện lại skeleton); hết PENDING thì dừng.
    refetchInterval: (q) => (hasPending(q.state.data) ? POLL_MS : false),
  })

  const polling = hasPending(query.data)
  const stats = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: fetchAdminStats,
    enabled: isAdmin,
    retry: 1,
    refetchInterval: polling ? POLL_MS : false,
  })

  // Đếm lỗi liên tiếp khi tự làm mới; tải thành công hoặc đổi trang/bộ lọc là về 0 (như trang /orders).
  const key = `${filters.status}:${filters.userId}:${page}`
  if (pollFails.key !== key || pollFails.dataAt !== query.dataUpdatedAt || pollFails.errorAt !== query.errorUpdatedAt) {
    const reset = pollFails.key !== key || pollFails.dataAt !== query.dataUpdatedAt
    setPollFails({ key, dataAt: query.dataUpdatedAt, errorAt: query.errorUpdatedAt, count: reset ? 0 : pollFails.count + 1 })
  }

  const announcement = useStatusAnnouncements(query.data?.content, key)

  const apiError = query.error ? toApiError(query.error) : null
  useEffect(() => {
    if (apiError?.status === 401) {
      clearSession()
      navigate('/login?reason=expired', { replace: true })
    }
  }, [apiError?.status, navigate])

  // `?page=99` vượt quá số trang: về trang cuối.
  const totalPages = query.data?.totalPages ?? 0
  const { status, userId } = filters
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setParams(adminOrdersSearch({ status, userId }, totalPages), { replace: true })
  }, [totalPages, page, status, userId, setParams])

  if (!session) return <Navigate to="/login" replace />
  // JWT không có ROLE_ADMIN (hoặc backend trả 403 FORBIDDEN): trang 403 chung.
  if (!isAdmin || apiError?.status === 403) return <ForbiddenPage />

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader
        user={session.user}
        onLogout={() => {
          clearSession()
          navigate('/login', { replace: true })
        }}
      />
      <AdminOrdersView
        filters={filters}
        onFiltersChange={(f) => setParams(adminOrdersSearch(f, 1))}
        page={page}
        onPageChange={(p) => setParams(adminOrdersSearch(filters, p))}
        data={query.data}
        loading={query.isPending}
        // Đã có dữ liệu mà làm mới lỗi: giữ bảng, chỉ cảnh báo khi lỗi liên tiếp.
        error={query.data ? null : (apiError?.message ?? null)}
        onRetry={() => query.refetch()}
        retrying={query.isFetching}
        stats={stats.data}
        statsLoading={stats.isPending}
        // Thẻ thống kê lỗi nhưng còn số cũ thì giữ số cũ.
        statsError={!stats.data && stats.isError}
        polling={polling}
        pollFailed={pollFails.count >= POLL_FAILS_BEFORE_WARNING}
        announcement={announcement}
      />
    </div>
  )
}
