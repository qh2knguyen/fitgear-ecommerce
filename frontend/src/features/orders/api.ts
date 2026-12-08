import { api } from '@/lib/api'
import type { OrderStatus, OrderSummary, Page } from '@/types/api'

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
