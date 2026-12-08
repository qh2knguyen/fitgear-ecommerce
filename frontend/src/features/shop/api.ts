import { api } from '@/lib/api'
import type { Category, CreateOrderRequest, Order, Product } from '@/types/api'

/** `GET /products?category=` → danh sách sắp theo tên; không truyền `category` = tất cả. */
export async function fetchProducts(category?: Category): Promise<Product[]> {
  const { data } = await api.get<Product[]>('/products', { params: category ? { category } : undefined })
  return data
}

/** `POST /orders` → 201 đơn `PENDING`; lỗi 400 (sai size, …), 404 `PRODUCT_NOT_FOUND`, 503 `IDENTITY_UNAVAILABLE`. */
export async function createOrder(body: CreateOrderRequest): Promise<Order> {
  const { data } = await api.post<Order>('/orders', body)
  return data
}
