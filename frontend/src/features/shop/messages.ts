import { toast } from 'sonner'
import type { NormalizedApiError } from '@/lib/api'
import type { Product } from '@/types/api'

export const shopMessages = {
  busy: 'Hệ thống đang bận, vui lòng thử lại sau.',
  orderFailedTitle: 'Chưa đặt được hàng',
  orderCreated: 'Đã tạo đơn',
}

/** Lỗi `POST /orders` → Alert trong chân giỏ. 503 (Identity/CB) và 5xx: câu chung; 400/404: `message` của server. */
export function orderErrorFor(e: NormalizedApiError) {
  const busy = e.status !== undefined && e.status >= 500
  return { title: shopMessages.orderFailedTitle, message: busy ? shopMessages.busy : e.message }
}

export function addedToast(product: Product, size: string | null, quantity: number) {
  toast.success(`Đã thêm ${product.name}${size ? ` (size ${size})` : ''} × ${quantity} vào giỏ.`)
}
