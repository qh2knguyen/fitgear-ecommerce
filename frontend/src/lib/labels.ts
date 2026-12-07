import type { Category, OrderStatus, PaymentMethod, PaymentStatus } from '@/types/api'

export const categoryLabels: Record<Category, string> = {
  APPAREL: 'Quần áo',
  FOOTWEAR: 'Giày',
  EQUIPMENT: 'Dụng cụ tập',
  ACCESSORIES: 'Phụ kiện',
}

/** Thứ tự tab danh mục. */
export const categoryOrder: Category[] = ['APPAREL', 'FOOTWEAR', 'EQUIPMENT', 'ACCESSORIES']

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  CREDIT_CARD: 'Thẻ tín dụng',
  E_WALLET: 'Ví điện tử',
  BANK_TRANSFER: 'Chuyển khoản',
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: 'Đang xử lý',
  PAID: 'Đã thanh toán',
  FAILED: 'Thất bại',
  CANCELLED: 'Đã hủy',
}

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  SUCCESS: 'Thành công',
  FAILED: 'Thất bại',
  REFUNDED: 'Đã hoàn tiền',
  CANCELLED: 'Đã hủy',
}

/** Thanh toán chưa có `status` (đơn còn PENDING). */
export const paymentProcessingLabel = 'Đang xử lý'
