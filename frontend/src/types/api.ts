/** Kiểu dữ liệu theo docs/api.md. Thời gian là chuỗi ISO-8601 (UTC). */

export type Role = 'ROLE_CUSTOMER' | 'ROLE_ADMIN'

export interface User {
  id: string
  email: string
  fullName: string
  roles: Role[]
  createdAt?: string
}

export interface LoginResponse {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: User
}

/** Lỗi chung `{ code, message, timestamp }`. */
export interface ApiError {
  code: string
  message: string
  timestamp: string
}

export type Category = 'APPAREL' | 'FOOTWEAR' | 'EQUIPMENT' | 'ACCESSORIES'

export interface Product {
  id: string
  name: string
  description: string
  price: number
  imageUrl: string
  category: Category
  /** Rỗng = một cỡ, không chọn size. */
  sizes: string[]
}

export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED'
export type PaymentMethod = 'CREDIT_CARD' | 'E_WALLET' | 'BANK_TRANSFER'
export type PaymentStatus = 'SUCCESS' | 'FAILED' | 'REFUNDED' | 'CANCELLED'

export interface OrderItem {
  productId: string
  productName: string
  size: string | null
  unitPrice: number
  quantity: number
  subtotal: number
}

/** Khối `payment` trong `GET /orders/{id}`; field null bị lược bỏ. */
export interface OrderPaymentInfo {
  available: boolean
  paymentId?: string
  status?: PaymentStatus
  amount?: number
  method?: PaymentMethod
  processedAt?: string
  failureReason?: string
  /** Chỉ có khi `available: false` (fallback Circuit Breaker). */
  message?: string
}

export interface Order {
  id: string
  userId: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  totalAmount: number
  items: OrderItem[]
  failureReason: string | null
  cancelReason: string | null
  createdAt: string
  updatedAt: string
}

export interface OrderDetail extends Order {
  payment: OrderPaymentInfo
}

/** Dòng trong `GET /orders` và `GET /admin/orders`. */
export interface OrderSummary {
  id: string
  userId: string
  status: OrderStatus
  totalAmount: number
  itemCount: number
  paymentMethod: PaymentMethod
  createdAt: string
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

/** `GET /payments/order/{orderId}`. */
export interface Payment {
  paymentId: string
  orderId: string
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  failureReason: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateOrderRequest {
  items: { productId: string; size?: string; quantity: number }[]
  paymentMethod: PaymentMethod
}
