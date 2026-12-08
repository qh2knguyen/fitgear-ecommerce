/** URL, phân trang và câu chữ của trang /orders (không chứa component). */
import { orderStatusLabels } from '@/lib/labels'
import type { OrderStatus } from '@/types/api'

export type StatusFilter = OrderStatus | 'ALL'

/** Thứ tự trong Select "Trạng thái". */
export const statusFilterOrder: OrderStatus[] = ['PENDING', 'PAID', 'FAILED', 'CANCELLED']

/** `?status=` trên URL → bộ lọc; giá trị lạ coi như "Tất cả". */
export function parseStatus(raw: string | null): StatusFilter {
  return raw && (statusFilterOrder as string[]).includes(raw) ? (raw as OrderStatus) : 'ALL'
}

/** `?page=` trên URL bắt đầu từ 1 (pages/orders.md); giá trị lạ → 1. */
export function parsePage(raw: string | null): number {
  const n = Number(raw)
  return Number.isInteger(n) && n >= 1 ? n : 1
}

/** Trang chi tiết đơn. */
export const orderHref = (id: string) => `/orders/${id}`

/** Tham số URL cho bộ lọc + trang; bỏ phần mặc định để URL gọn (`/orders`). */
export function ordersSearch(status: StatusFilter, page: number): Record<string, string> {
  return {
    ...(status === 'ALL' ? {} : { status }),
    ...(page > 1 ? { page: String(page) } : {}),
  }
}

/** Các số trang cần hiện: luôn có trang đầu, trang cuối, trang hiện tại ±1; chỗ hở là "…". */
export function pageItems(current: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total))
  // Ở gần hai đầu, hiện thêm để số nút ổn định (1 2 3 4 5 … 13).
  if (current <= 3) [2, 3, 4, 5].forEach((p) => pages.add(p))
  if (current >= total - 2) [total - 4, total - 3, total - 2, total - 1].forEach((p) => pages.add(p))
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('gap')
    out.push(p)
  })
  return out
}

export const ordersMessages = {
  title: 'Đơn của tôi',
  empty: 'Bạn chưa có đơn hàng nào',
  emptyHint: 'Chọn sản phẩm và đặt hàng, đơn sẽ hiện ở đây.',
  shopNow: 'Mua sắm ngay',
  emptyFiltered: (s: OrderStatus) => `Không có đơn nào ở trạng thái ${orderStatusLabels[s]}.`,
  showAll: 'Xem tất cả đơn',
  loadFailed: 'Không tải được danh sách đơn',
  polling: 'Tự cập nhật mỗi 3 giây',
  pollFailed: 'Không cập nhật được trạng thái, đang thử lại.',
  statusChanged: (short: string, s: OrderStatus) => `Đơn ${short} đã chuyển sang ${orderStatusLabels[s]}.`,
}
