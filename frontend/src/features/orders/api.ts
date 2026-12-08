import { api } from '@/lib/api'
import type { Order, OrderDetail, OrderStatus, OrderSummary, Page } from '@/types/api'

/** Số đơn mỗi trang (mặc định của API, docs/api.md "Quy ước chung"). */
export const ORDERS_PAGE_SIZE = 10

export interface MyOrdersParams {
  /** Bắt đầu từ 0 như API. */
  page: number
  size?: number
  status?: OrderStatus
}

/** `GET /orders?page=0&size=10&status=` → đơn của user trong JWT, mới nhất trước. */
export async function fetchMyOrders({ page, size = ORDERS_PAGE_SIZE, status }: MyOrdersParams): Promise<Page<OrderSummary>> {
  const { data } = await api.get<Page<OrderSummary>>('/orders', {
    params: { page, size, ...(status ? { status } : {}) },
  })
  return data
}

/** `GET /orders/{id}` → chi tiết + khối `payment` (fallback `available: false` khi Circuit Breaker mở). 403/404 khi không phải đơn của mình. */
export async function fetchOrder(id: string): Promise<OrderDetail> {
  const { data } = await api.get<OrderDetail>(`/orders/${id}`)
  return data
}

/** `POST /orders/{id}/cancel` (body `{ reason }` không bắt buộc) → đơn `CANCELLED` (OrderResponse, không có khối `payment`); 409 `INVALID_ORDER_STATE` khi đã FAILED/CANCELLED. */
export async function cancelOrder(id: string, reason?: string): Promise<Order> {
  const { data } = await api.post<Order>(`/orders/${id}/cancel`, reason ? { reason } : {})
  return data
}
