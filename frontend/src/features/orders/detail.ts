/** Logic hiển thị trang chi tiết đơn (không chứa component): các bước tiến trình, khi nào tự làm mới, câu chữ. */
import { formatDateTime, shortId } from '@/lib/format'
import { orderStatusLabels, paymentMethodLabels } from '@/lib/labels'
import type { Order, OrderDetail } from '@/types/api'

export type StepState = 'done' | 'current' | 'failed' | 'cancelled' | 'upcoming'

export interface ProgressStep {
  label: string
  state: StepState
  /** Dòng phụ: thời gian hoặc ghi chú. */
  note?: string
}

/** Chữ ẩn cho trình đọc màn hình theo trạng thái bước (pages/order-detail.md). */
export const stepStateLabels: Record<StepState, string> = {
  done: 'đã xong',
  current: 'đang thực hiện',
  failed: 'thất bại',
  cancelled: 'đã hủy',
  upcoming: 'chưa tới',
}

const at = (iso?: string) => (iso ? formatDateTime(iso) : undefined)

/**
 * 3 bước "Tạo đơn → Thanh toán → Hoàn tất" theo trạng thái đơn và thanh toán (bảng trong pages/order-detail.md).
 * Thêm một trường hợp của Saga: đơn PAID vừa hủy, Payment chưa kịp hoàn tiền (`payment.status` còn SUCCESS)
 * → bước 3 "đang thực hiện" với ghi chú "Đang hoàn tiền".
 */
export function orderSteps(order: OrderDetail): ProgressStep[] {
  const created: ProgressStep = { label: 'Tạo đơn', state: 'done', note: at(order.createdAt) }
  const p = order.payment
  const paidAt = at(p.processedAt) ?? at(order.updatedAt)

  switch (order.status) {
    case 'PENDING':
      return [
        created,
        { label: 'Thanh toán', state: 'current', note: 'Đang chờ xử lý' },
        { label: 'Hoàn tất', state: 'upcoming' },
      ]
    case 'PAID':
      return [
        created,
        { label: 'Thanh toán', state: 'done', note: paidAt },
        { label: 'Hoàn tất', state: 'done', note: paidAt },
      ]
    case 'FAILED':
      return [
        created,
        { label: 'Thanh toán', state: 'failed', note: 'Thanh toán thất bại' },
        { label: 'Hoàn tất', state: 'upcoming' },
      ]
    case 'CANCELLED':
      if (p.status === 'REFUNDED') {
        return [
          created,
          { label: 'Thanh toán', state: 'done', note: 'Đã thanh toán' },
          { label: 'Đã hủy', state: 'cancelled', note: 'Đã hoàn tiền' },
        ]
      }
      if (p.status === 'SUCCESS') {
        return [
          created,
          { label: 'Thanh toán', state: 'done', note: 'Đã thanh toán' },
          { label: 'Đã hủy', state: 'current', note: 'Đang hoàn tiền' },
        ]
      }
      return [
        created,
        { label: 'Thanh toán', state: 'cancelled', note: 'Đã hủy' },
        { label: 'Hoàn tất', state: 'upcoming' },
      ]
  }
}

/** Bước mang `aria-current="step"`: bước đầu chưa "xong"; nếu cả 3 đã xong thì bước cuối. */
export function currentStepIndex(steps: ProgressStep[]): number {
  const i = steps.findIndex((s) => s.state !== 'done')
  return i === -1 ? steps.length - 1 : steps[i].state === 'upcoming' ? i - 1 : i
}

/** Có thể hủy khi PENDING hoặc PAID (docs/api.md `POST /orders/{id}/cancel`). */
export const canCancel = (order: Pick<Order, 'status'>) => order.status === 'PENDING' || order.status === 'PAID'

/**
 * Tự làm mới khi kết quả còn có thể đổi: đơn PENDING, Payment không phản hồi (Circuit Breaker),
 * hoặc đơn vừa hủy mà Payment chưa hoàn tiền.
 */
export function shouldPoll(order?: OrderDetail): boolean {
  if (!order) return false
  return (
    order.status === 'PENDING' ||
    !order.payment.available ||
    (order.status === 'CANCELLED' && order.payment.status === 'SUCCESS')
  )
}

/** Gộp response của `POST /cancel` (không có `payment`) vào chi tiết đang hiển thị. */
export function mergeCancelled(prev: OrderDetail, next: Order): OrderDetail {
  return { ...prev, ...next, payment: prev.payment }
}

/** Câu cho vùng `role="status"` khi lần tải sau khác lần trước (pages/order-detail.md "Tự làm mới"). */
export function changeAnnouncement(prev: OrderDetail, next: OrderDetail): string | null {
  if (prev.status !== next.status) return `Đơn đã chuyển sang ${orderStatusLabels[next.status]}.`
  if (!prev.payment.available && next.payment.available) return 'Đã lấy lại được thông tin thanh toán.'
  if (prev.payment.status !== 'REFUNDED' && next.payment.status === 'REFUNDED') return 'Đã hoàn tiền cho đơn.'
  return null
}

export const detailMessages = {
  back: 'Quay lại',
  title: 'Đơn hàng',
  createdAt: (o: Order) => `Tạo lúc ${formatDateTime(o.createdAt)} · ${paymentMethodLabels[o.paymentMethod]}`,
  failed: (reason: string | null) => `Thanh toán thất bại: ${reason ?? 'không rõ lý do'}`,
  cancelReason: (reason: string) => `Lý do hủy: ${reason}`,
  paymentPending: 'Đang xử lý thanh toán, trang sẽ tự cập nhật…',
  paymentUnavailable: 'Không lấy được thông tin thanh toán, đang thử lại…',
  refunded: (o: Order) => `Đã hoàn tiền về ${paymentMethodLabels[o.paymentMethod]}.`,
  cancel: 'Hủy đơn',
  cancelTitle: 'Hủy đơn này?',
  cancelPaid: 'Đơn đã thanh toán sẽ được hoàn tiền.',
  cancelPending: (o: Order) => `Đơn ${shortId(o.id)} chưa thanh toán sẽ bị hủy, không khôi phục được.`,
  cancelKeep: 'Không',
  cancelling: 'Đang hủy…',
  cancelled: (o: Order) => `Đã hủy đơn ${shortId(o.id)}.`,
  notFound: 'Không tìm thấy đơn hàng.',
  notFoundHint: 'Đơn không tồn tại hoặc không thuộc tài khoản của bạn.',
  backToList: 'Về Đơn của tôi',
  loadFailed: 'Không tải được đơn hàng',
}
