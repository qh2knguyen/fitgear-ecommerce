/**
 * Dữ liệu giả cho trang /dev/design, đúng kiểu của docs/api.md.
 * Sản phẩm lấy nguyên từ order-service/.../V3__fitness_catalogue.sql.
 * Thời gian là UTC; hiển thị theo giờ máy (UTC+7 → 03:00Z thành 10:00).
 */
import type {
  OrderDetail,
  OrderItem,
  OrderSummary,
  Page,
  Payment,
  Product,
  User,
} from '@/types/api'

const pid = (n: number) => `00000000-0000-4000-8000-0000000000${String(n).padStart(2, '0')}`

// ---------------------------------------------------------------- Sản phẩm (12)

export const products: Product[] = [
  { id: pid(1), name: 'Tạ tay bọc cao su 5 kg', description: 'Cặp 2 quả, tay cầm nhám chống trơn', price: 450000, imageUrl: '/img/products/dumbbell-5kg.png', category: 'EQUIPMENT', sizes: [] },
  { id: pid(2), name: 'Bình nước thể thao 1 L', description: 'Nhựa Tritan không BPA, nắp bật một tay', price: 150000, imageUrl: '/img/products/bottle-1l.png', category: 'ACCESSORIES', sizes: [] },
  { id: pid(3), name: 'Áo thun tập gym thoáng khí', description: 'Vải co giãn 4 chiều, thấm hút mồ hôi nhanh', price: 250000, imageUrl: '/img/products/training-tee.png', category: 'APPAREL', sizes: ['S', 'M', 'L', 'XL'] },
  { id: pid(4), name: 'Quần short chạy bộ 2 lớp', description: 'Lớp lót bó bên trong, túi khoá kéo sau lưng', price: 290000, imageUrl: '/img/products/running-shorts.png', category: 'APPAREL', sizes: ['S', 'M', 'L', 'XL'] },
  { id: pid(5), name: 'Giày chạy bộ đệm êm', description: 'Đế EVA êm chân, mũ giày dệt thoáng khí', price: 1490000, imageUrl: '/img/products/running-shoes.png', category: 'FOOTWEAR', sizes: ['39', '40', '41', '42', '43', '44'] },
  { id: pid(6), name: 'Giày tập gym đế bằng', description: 'Đế cao su phẳng, bám sàn khi squat và deadlift', price: 1190000, imageUrl: '/img/products/training-shoes.png', category: 'FOOTWEAR', sizes: ['39', '40', '41', '42', '43', '44'] },
  { id: pid(7), name: 'Găng tay tập gym có quấn cổ tay', description: 'Da tổng hợp, lòng bàn tay đệm silicon', price: 220000, imageUrl: '/img/products/gym-gloves.png', category: 'ACCESSORIES', sizes: ['S', 'M', 'L', 'XL'] },
  { id: pid(8), name: 'Thảm tập yoga TPE 6 mm', description: '183 x 61 cm, hai mặt chống trượt', price: 390000, imageUrl: '/img/products/yoga-mat.png', category: 'EQUIPMENT', sizes: [] },
  { id: pid(9), name: 'Bộ dây kháng lực 5 mức', description: '5 dây kèm tay cầm, quai cổ chân và túi đựng', price: 320000, imageUrl: '/img/products/resistance-bands.png', category: 'EQUIPMENT', sizes: [] },
  { id: pid(10), name: 'Dây nhảy tốc độ', description: 'Cáp thép bọc nhựa, chỉnh được độ dài', price: 120000, imageUrl: '/img/products/jump-rope.png', category: 'EQUIPMENT', sizes: [] },
  { id: pid(11), name: 'Áo bra thể thao nữ', description: 'Nâng đỡ vừa, mút đệm tháo rời', price: 320000, imageUrl: '/img/products/sports-bra.png', category: 'APPAREL', sizes: ['S', 'M', 'L'] },
  { id: pid(12), name: 'Đai lưng tập tạ', description: 'Da PU bản 10 cm, khoá cài kim loại', price: 450000, imageUrl: '/img/products/lifting-belt.png', category: 'ACCESSORIES', sizes: ['S', 'M', 'L', 'XL'] },
]

const productById = (id: string) => {
  const p = products.find((x) => x.id === id)
  if (!p) throw new Error(`Unknown product ${id}`)
  return p
}

/** Dòng đơn từ sản phẩm: copy tên và giá như order-service. */
function line(n: number, quantity: number, size: string | null = null): OrderItem {
  const p = productById(pid(n))
  return { productId: p.id, productName: p.name, size, unitPrice: p.price, quantity, subtotal: p.price * quantity }
}

const total = (items: OrderItem[]) => items.reduce((sum, i) => sum + i.subtotal, 0)

// ---------------------------------------------------------------- Người dùng

export const customer: User = {
  id: '3f1c9a0b-2d4e-4f6a-8b1c-5d7e9f0a1b2c',
  email: 'alice@example.com',
  fullName: 'Alice Nguyen',
  roles: ['ROLE_CUSTOMER'],
  createdAt: '2026-12-01T02:15:00Z',
}

export const customer2: User = {
  id: '9a0b7c6d-5e4f-4a3b-9c2d-1e0f2a3b4c5d',
  email: 'binh.tran@example.com',
  fullName: 'Trần Văn Bình',
  roles: ['ROLE_CUSTOMER'],
  createdAt: '2026-12-03T08:40:00Z',
}

export const admin: User = {
  id: '00000000-0000-4000-9000-000000000001',
  email: 'admin@fitgear.local',
  fullName: 'Quản trị viên',
  roles: ['ROLE_ADMIN'],
  createdAt: '2026-11-30T00:00:00Z',
}

// ---------------------------------------------------------------- Chi tiết đơn (mọi trạng thái)

const paidItems = [line(5, 1, '42'), line(1, 2)]
const pendingItems = [line(4, 1, 'L'), line(2, 1)]
const failedItems = [line(8, 1), line(9, 1), line(10, 1)]
const refundedItems = [line(3, 2, 'M'), line(11, 1, 'S')]
const cancelledItems = [line(6, 1, '41')]

/** PAID, thanh toán SUCCESS. */
export const orderPaid: OrderDetail = {
  id: '7d9e4a1c-8b2f-4c3d-9e5a-6f7b8c9d0e1f',
  userId: customer.id,
  status: 'PAID',
  paymentMethod: 'CREDIT_CARD',
  totalAmount: total(paidItems),
  items: paidItems,
  failureReason: null,
  cancelReason: null,
  createdAt: '2026-12-09T03:00:00Z',
  updatedAt: '2026-12-09T03:00:03Z',
  payment: {
    available: true,
    paymentId: 'c4d5e6f7-a8b9-4c0d-8e1f-2a3b4c5d6e7f',
    status: 'SUCCESS',
    amount: total(paidItems),
    method: 'CREDIT_CARD',
    processedAt: '2026-12-09T03:00:03Z',
  },
}

/** PENDING: Payment chưa xử lý xong (404 → `{ available: true }`). */
export const orderPending: OrderDetail = {
  id: '51ab03f2-6c7d-4e8f-a901-b2c3d4e5f607',
  userId: customer.id,
  status: 'PENDING',
  paymentMethod: 'E_WALLET',
  totalAmount: total(pendingItems),
  items: pendingItems,
  failureReason: null,
  cancelReason: null,
  createdAt: '2026-12-09T02:40:00Z',
  updatedAt: '2026-12-09T02:40:00Z',
  payment: { available: true },
}

/** FAILED: ví không đủ tiền (chuỗi lý do lấy từ SimulatedPaymentGateway). */
export const orderFailed: OrderDetail = {
  id: '0c3f88d0-1a2b-4c3d-8e4f-5a6b7c8d9e0f',
  userId: customer.id,
  status: 'FAILED',
  paymentMethod: 'E_WALLET',
  totalAmount: total(failedItems),
  items: failedItems,
  failureReason: 'Insufficient wallet balance (simulated)',
  cancelReason: null,
  createdAt: '2026-12-08T14:10:00Z',
  updatedAt: '2026-12-08T14:10:02Z',
  payment: {
    available: true,
    paymentId: 'e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a5b',
    status: 'FAILED',
    amount: total(failedItems),
    method: 'E_WALLET',
    processedAt: '2026-12-08T14:10:02Z',
    failureReason: 'Insufficient wallet balance (simulated)',
  },
}

/** CANCELLED sau khi đã PAID → payment REFUNDED. */
export const orderCancelledRefunded: OrderDetail = {
  id: 'a41e7b95-3c2d-4b1a-9f8e-7d6c5b4a3f2e',
  userId: customer.id,
  status: 'CANCELLED',
  paymentMethod: 'CREDIT_CARD',
  totalAmount: total(refundedItems),
  items: refundedItems,
  failureReason: null,
  cancelReason: 'Đổi ý',
  createdAt: '2026-12-07T08:22:00Z',
  updatedAt: '2026-12-07T08:40:10Z',
  payment: {
    available: true,
    paymentId: 'f7e6d5c4-b3a2-4918-8f7e-6d5c4b3a2918',
    status: 'REFUNDED',
    amount: total(refundedItems),
    method: 'CREDIT_CARD',
    processedAt: '2026-12-07T08:40:10Z',
  },
}

/** CANCELLED khi còn PENDING → payment CANCELLED. */
export const orderCancelledUnpaid: OrderDetail = {
  id: 'b52c19d4-7e6f-4a5b-8c9d-0e1f2a3b4c5d',
  userId: customer.id,
  status: 'CANCELLED',
  paymentMethod: 'BANK_TRANSFER',
  totalAmount: total(cancelledItems),
  items: cancelledItems,
  failureReason: null,
  cancelReason: null,
  createdAt: '2026-12-06T12:05:00Z',
  updatedAt: '2026-12-06T12:05:40Z',
  payment: {
    available: true,
    paymentId: 'a9b8c7d6-e5f4-4a3b-9c2d-1e0f9a8b7c6d',
    status: 'CANCELLED',
    amount: total(cancelledItems),
    method: 'BANK_TRANSFER',
    processedAt: '2026-12-06T12:05:40Z',
  },
}

/** PAID nhưng Payment không phản hồi (fallback Circuit Breaker). */
export const orderPaymentUnavailable: OrderDetail = {
  ...orderPaid,
  payment: { available: false, message: 'Payment service is temporarily unavailable' },
}

export const orderDetails = {
  paid: orderPaid,
  pending: orderPending,
  failed: orderFailed,
  cancelledRefunded: orderCancelledRefunded,
  cancelledUnpaid: orderCancelledUnpaid,
  paymentUnavailable: orderPaymentUnavailable,
} satisfies Record<string, OrderDetail>

// ---------------------------------------------------------------- Danh sách đơn

const toSummary = (o: OrderDetail): OrderSummary => ({
  id: o.id,
  userId: o.userId,
  status: o.status,
  totalAmount: o.totalAmount,
  itemCount: o.items.reduce((n, i) => n + i.quantity, 0),
  paymentMethod: o.paymentMethod,
  createdAt: o.createdAt,
})

const customerOrders = [orderPaid, orderPending, orderFailed, orderCancelledRefunded, orderCancelledUnpaid]

/** `GET /orders?page=0&size=10` của alice. */
export const myOrdersPage: Page<OrderSummary> = {
  content: customerOrders.map(toSummary),
  page: 0,
  size: 10,
  totalElements: 23,
  totalPages: 3,
}

export const emptyOrdersPage: Page<OrderSummary> = { content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 }

/** `GET /admin/orders?page=0&size=10`: đơn của nhiều người. */
export const adminOrdersPage: Page<OrderSummary> = {
  content: (
    [
    ...customerOrders.map(toSummary),
    { id: 'd3e4f5a6-b7c8-4d9e-8f0a-1b2c3d4e5f6a', userId: customer2.id, status: 'PAID', totalAmount: 1640000, itemCount: 2, paymentMethod: 'BANK_TRANSFER', createdAt: '2026-12-09T01:15:00Z' },
    { id: 'e4f5a6b7-c8d9-4e0f-9a1b-2c3d4e5f6a7b', userId: customer2.id, status: 'PENDING', totalAmount: 320000, itemCount: 1, paymentMethod: 'CREDIT_CARD', createdAt: '2026-12-09T03:05:00Z' },
    { id: 'f5a6b7c8-d9e0-4f1a-8b2c-3d4e5f6a7b8c', userId: customer2.id, status: 'FAILED', totalAmount: 450000, itemCount: 1, paymentMethod: 'CREDIT_CARD', createdAt: '2026-12-08T10:30:00Z' },
    ] satisfies OrderSummary[]
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  page: 0,
  size: 10,
  totalElements: 128,
  totalPages: 13,
}

/** Số liệu 5 thẻ thống kê admin (`totalElements` theo từng trạng thái). */
export const adminStats = { total: 128, PENDING: 3, PAID: 97, FAILED: 20, CANCELLED: 8 }

// ---------------------------------------------------------------- Thanh toán (`GET /payments/order/{id}`)

export const payments: Payment[] = [orderPaid, orderFailed, orderCancelledRefunded, orderCancelledUnpaid].map((o) => ({
  paymentId: o.payment.paymentId!,
  orderId: o.id,
  amount: o.totalAmount,
  method: o.paymentMethod,
  status: o.payment.status!,
  failureReason: o.payment.failureReason ?? null,
  createdAt: o.createdAt,
  updatedAt: o.payment.processedAt!,
}))
