import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AppHeader } from '@/components/AppHeader'
import { useAuth, useSession } from '@/features/auth/useAuth'
import { toApiError } from '@/lib/api'
import { ordersMessages, ordersSearch, parsePage, parseStatus, type StatusFilter } from './filters'
import { OrdersView } from './OrdersView'
import { hasPending, useMyOrders } from './queries'
import { useStatusAnnouncements } from './useStatusAnnouncements'

const POLL_FAILS_BEFORE_WARNING = 3

/**
 * /orders (CUSTOMER, route bọc RequireAuth + RequireRole): `GET /orders?page=&size=&status=`, bộ lọc và trang đồng bộ URL
 * (`/orders?status=PAID&page=2`, trang trên URL bắt đầu từ 1). Có đơn PENDING thì tự làm mới (useMyOrders).
 */
export default function OrdersPage() {
  const { user } = useSession()
  const { signOut } = useAuth()
  const [params, setParams] = useSearchParams()
  const status = parseStatus(params.get('status'))
  const page = parsePage(params.get('page'))
  const [pollFails, setPollFails] = useState({ key: '', dataAt: 0, errorAt: 0, count: 0 })

  useEffect(() => {
    document.title = `${ordersMessages.title} · FitGear`
  }, [])

  const query = useMyOrders(status, page)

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

  // `?page=9` vượt quá số trang (đơn ít đi, gõ tay URL): về trang cuối.
  const totalPages = query.data?.totalPages ?? 0
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setParams(ordersSearch(status, totalPages), { replace: true })
  }, [totalPages, page, status, setParams])

  const setFilter = (s: StatusFilter) => setParams(ordersSearch(s, 1))
  const setPage = (p: number) => setParams(ordersSearch(status, p))

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={user} onLogout={() => signOut()} />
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
