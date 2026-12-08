import { api } from '@/lib/api'
import { ORDERS_PAGE_SIZE } from '@/features/orders/api'
import { statusFilterOrder } from '@/features/orders/filters'
import type { OrderStatus, OrderSummary, Page } from '@/types/api'
import type { AdminStats } from './filters'

export interface AdminOrdersParams {
  /** Bắt đầu từ 0 như API. */
  page: number
  size?: number
  status?: OrderStatus
  userId?: string
}

/** `GET /admin/orders?page=&size=&status=&userId=` (ROLE_ADMIN) → đơn của mọi người, mới nhất trước. */
export async function fetchAdminOrders({ page, size = ORDERS_PAGE_SIZE, status, userId }: AdminOrdersParams): Promise<Page<OrderSummary>> {
  const { data } = await api.get<Page<OrderSummary>>('/admin/orders', {
    params: { page, size, ...(status ? { status } : {}), ...(userId ? { userId } : {}) },
  })
  return data
}

/**
 * Số liệu 5 thẻ thống kê.
 *
 * GHI CHÚ: docs/api.md KHÔNG có API thống kê. Thay vì đếm trên trang hiện tại (chỉ 10 đơn, số sai lệch khi có nhiều trang),
 * gọi 5 lần `GET /admin/orders?size=1` (không lọc, rồi lần lượt status=PENDING|PAID|FAILED|CANCELLED) và lấy `totalElements`
 * (pages/admin-orders.md). Số liệu là của toàn hệ thống, không phụ thuộc trang hay bộ lọc User ID. Một lần gọi lỗi thì cả khối lỗi.
 * Khi backend có endpoint thống kê thì chỉ cần thay hàm này.
 */
export async function fetchAdminStats(): Promise<AdminStats> {
  const [all, ...byStatus] = await Promise.all([
    fetchAdminOrders({ page: 0, size: 1 }),
    ...statusFilterOrder.map((status) => fetchAdminOrders({ page: 0, size: 1, status })),
  ])
  const counts = Object.fromEntries(statusFilterOrder.map((s, i) => [s, byStatus[i].totalElements])) as Record<OrderStatus, number>
  return { total: all.totalElements, ...counts }
}
