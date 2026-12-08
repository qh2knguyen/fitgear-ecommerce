import { useQuery } from '@tanstack/react-query'
import { hasPending, LIST_POLL_MS } from '@/features/orders/queries'
import { fetchAdminOrders, fetchAdminStats } from './api'
import type { AdminFilters } from './filters'

export const adminKeys = {
  orders: (f: AdminFilters, page: number) => ['admin', 'orders', f.status, f.userId, page] as const,
  stats: ['admin', 'stats'] as const,
}

/** `GET /admin/orders?page=&size=&status=&userId=`; `page` bắt đầu từ 1 như trên URL. Có đơn PENDING trên trang thì tự làm mới. */
export function useAdminOrders(filters: AdminFilters, page: number) {
  return useQuery({
    queryKey: adminKeys.orders(filters, page),
    queryFn: () =>
      fetchAdminOrders({
        page: page - 1,
        status: filters.status === 'ALL' ? undefined : filters.status,
        userId: filters.userId || undefined,
      }),
    retry: 1,
    refetchInterval: (q) => (hasPending(q.state.data) ? LIST_POLL_MS : false),
  })
}

/** 5 thẻ thống kê (5 lần `size=1`, xem `fetchAdminStats`); làm mới cùng nhịp với bảng khi bảng còn đơn PENDING. */
export function useAdminStats(polling: boolean) {
  return useQuery({
    queryKey: adminKeys.stats,
    queryFn: fetchAdminStats,
    retry: 1,
    refetchInterval: polling ? LIST_POLL_MS : false,
  })
}
