/** URL, kiểm tra User ID và câu chữ của trang /admin/orders (không chứa component). */
import { parsePage, parseStatus, type StatusFilter } from '@/features/orders/filters'
import type { OrderStatus } from '@/types/api'

export { parsePage, parseStatus }

export interface AdminFilters {
  status: StatusFilter
  /** UUID đầy đủ của người mua; chuỗi rỗng = không lọc. */
  userId: string
}

/** Số liệu 5 thẻ thống kê: `totalElements` của toàn hệ thống, không phụ thuộc bộ lọc hay trang. */
export type AdminStats = { total: number } & Record<OrderStatus, number>

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const isUuid = (v: string) => UUID_RE.test(v)

/** `?userId=` trên URL: chỉ nhận UUID hợp lệ (gõ tay sai thì coi như không lọc). */
export function parseUserId(raw: string | null): string {
  const v = raw?.trim() ?? ''
  return isUuid(v) ? v.toLowerCase() : ''
}

/** `?status=&userId=&page=` (pages/admin-orders.md "Lọc đồng bộ URL"); bỏ phần mặc định để URL gọn. */
export function adminOrdersSearch({ status, userId }: AdminFilters, page: number): Record<string, string> {
  return {
    ...(status === 'ALL' ? {} : { status }),
    ...(userId ? { userId } : {}),
    ...(page > 1 ? { page: String(page) } : {}),
  }
}

export const hasFilter = (f: AdminFilters) => f.status !== 'ALL' || f.userId !== ''

export const adminMessages = {
  title: 'Quản lý đơn hàng',
  userIdLabel: 'User ID',
  userIdPlaceholder: 'Nhập UUID người dùng',
  userIdInvalid: 'User ID phải là UUID đầy đủ (36 ký tự), ví dụ 3f1c9a0b-…',
  apply: 'Lọc',
  clear: 'Xóa lọc',
  emptyFiltered: 'Không có đơn nào khớp bộ lọc.',
  emptyAll: 'Chưa có đơn nào trong hệ thống.',
  loadFailed: 'Không tải được danh sách đơn',
  statsFailed: 'Không tải được',
  polling: 'Tự cập nhật mỗi 3 giây',
  pollFailed: 'Không cập nhật được trạng thái, đang thử lại.',
}
