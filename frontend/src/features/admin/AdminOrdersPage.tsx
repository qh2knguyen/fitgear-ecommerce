import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AppHeader } from '@/components/AppHeader'
import { useAuth, useSession } from '@/features/auth/useAuth'
import { ForbiddenPage } from '@/features/errors/pages'
import { hasPending } from '@/features/orders/queries'
import { useStatusAnnouncements } from '@/features/orders/useStatusAnnouncements'
import { toApiError } from '@/lib/api'
import { AdminOrdersView } from './AdminOrdersView'
import { adminMessages, adminOrdersSearch, parsePage, parseStatus, parseUserId, type AdminFilters } from './filters'
import { useAdminOrders, useAdminStats } from './queries'

const POLL_FAILS_BEFORE_WARNING = 3

/**
 * /admin/orders (ROLE_ADMIN): `GET /admin/orders?page=&size=&status=&userId=` + 5 thẻ thống kê.
 * Bộ lọc và trang đồng bộ URL (`/admin/orders?status=PAID&userId=…&page=2`, trang trên URL bắt đầu từ 1).
 * Route bọc RequireAuth + RequireRole("ROLE_ADMIN"): chưa đăng nhập → /login, không phải ADMIN → trang 403.
 */
export default function AdminOrdersPage() {
  const { user } = useSession()
  const { signOut } = useAuth()
  const [params, setParams] = useSearchParams()
  const filters: AdminFilters = { status: parseStatus(params.get('status')), userId: parseUserId(params.get('userId')) }
  const page = parsePage(params.get('page'))
  const [pollFails, setPollFails] = useState({ key: '', dataAt: 0, errorAt: 0, count: 0 })

  const query = useAdminOrders(filters, page)
  const apiError = query.error ? toApiError(query.error) : null
  // Backend trả 403 (JWT cũ còn ROLE_ADMIN nhưng đã bị thu quyền…): trang 403 chung.
  const forbidden = apiError?.status === 403

  // Trang 403 tự đặt tiêu đề tab (effect của cha chạy sau con).
  useEffect(() => {
    if (!forbidden) document.title = `${adminMessages.title} · FitGear`
  }, [forbidden])

  const polling = hasPending(query.data)
  const stats = useAdminStats(polling)

  // Đếm lỗi liên tiếp khi tự làm mới; tải thành công hoặc đổi trang/bộ lọc là về 0 (như trang /orders).
  const key = `${filters.status}:${filters.userId}:${page}`
  if (pollFails.key !== key || pollFails.dataAt !== query.dataUpdatedAt || pollFails.errorAt !== query.errorUpdatedAt) {
    const reset = pollFails.key !== key || pollFails.dataAt !== query.dataUpdatedAt
    setPollFails({ key, dataAt: query.dataUpdatedAt, errorAt: query.errorUpdatedAt, count: reset ? 0 : pollFails.count + 1 })
  }

  const announcement = useStatusAnnouncements(query.data?.content, key)

  // `?page=99` vượt quá số trang: về trang cuối.
  const totalPages = query.data?.totalPages ?? 0
  const { status, userId } = filters
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setParams(adminOrdersSearch({ status, userId }, totalPages), { replace: true })
  }, [totalPages, page, status, userId, setParams])

  if (forbidden) return <ForbiddenPage />

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={user} onLogout={() => signOut()} />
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
