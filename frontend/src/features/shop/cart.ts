import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { Category, CreateOrderRequest, PaymentMethod, Product } from '@/types/api'

/** Bộ đếm trên thẻ sản phẩm: 1–10 mỗi lần thêm. */
export const CARD_MAX_QUANTITY = 10
/** Một dòng trong giỏ: tối đa 99 (giới hạn `quantity` của `POST /orders`). */
export const LINE_MAX_QUANTITY = 99

/**
 * Một dòng giỏ = cặp (sản phẩm, size). Lưu kèm tên, giá, ảnh, danh mục để giỏ hiển thị được
 * mà không cần tải lại danh sách sản phẩm. Giá chỉ để hiển thị: server tự tính lại khi đặt hàng.
 */
export interface CartLine {
  productId: string
  name: string
  price: number
  imageUrl: string
  category: Category
  /** null = sản phẩm một cỡ. */
  size: string | null
  quantity: number
}

export const lineKey = (l: Pick<CartLine, 'productId' | 'size'>) => `${l.productId}::${l.size ?? ''}`

const clamp = (n: number, max: number) => Math.min(Math.max(Math.trunc(n), 1), max)

// ---------------------------------------------------------------- Hàm thuần (dùng chung cho giỏ thật và giỏ giả ở /dev/design)

/** Thêm vào giỏ; cùng sản phẩm + cùng size thì cộng dồn số lượng. */
export function addLine(lines: CartLine[], product: Product, size: string | null, quantity: number): CartLine[] {
  const key = lineKey({ productId: product.id, size })
  const existing = lines.find((l) => lineKey(l) === key)
  if (existing) {
    return lines.map((l) => (l === existing ? { ...l, quantity: clamp(l.quantity + quantity, LINE_MAX_QUANTITY) } : l))
  }
  const line: CartLine = {
    productId: product.id,
    name: product.name,
    price: product.price,
    imageUrl: product.imageUrl,
    category: product.category,
    size,
    quantity: clamp(quantity, LINE_MAX_QUANTITY),
  }
  return [...lines, line]
}

export function setLineQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  return lines.map((l) => (lineKey(l) === key ? { ...l, quantity: clamp(quantity, LINE_MAX_QUANTITY) } : l))
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((l) => lineKey(l) !== key)
}

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0)
export const cartTotal = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.price * l.quantity, 0)

/** Body của `POST /orders` (docs/api.md): `size` bỏ trống với sản phẩm một cỡ. */
export function toOrderRequest(lines: CartLine[], paymentMethod: PaymentMethod): CreateOrderRequest {
  return {
    items: lines.map((l) => (l.size ? { productId: l.productId, size: l.size, quantity: l.quantity } : { productId: l.productId, quantity: l.quantity })),
    paymentMethod,
  }
}

// ---------------------------------------------------------------- Giỏ thật: localStorage (sống qua F5, đồng bộ giữa các tab)

const KEY = 'fitgear.cart'
const listeners = new Set<() => void>()
let cachedRaw: string | null | undefined
let cachedLines: CartLine[] = []

function isLine(x: unknown): x is CartLine {
  const l = x as CartLine
  return !!l && typeof l.productId === 'string' && typeof l.name === 'string' && typeof l.price === 'number' && typeof l.quantity === 'number'
}

function readLines(): CartLine[] {
  const raw = localStorage.getItem(KEY)
  if (raw === cachedRaw) return cachedLines
  cachedRaw = raw
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : []
    cachedLines = Array.isArray(parsed) ? parsed.filter(isLine) : []
  } catch {
    cachedLines = []
  }
  return cachedLines
}

function writeLines(lines: CartLine[]) {
  if (lines.length === 0) localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, JSON.stringify(lines))
  listeners.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) fn()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(fn)
    window.removeEventListener('storage', onStorage)
  }
}

export interface CartApi {
  lines: CartLine[]
  add: (product: Product, size: string | null, quantity: number) => void
  setQuantity: (key: string, quantity: number) => void
  remove: (key: string) => void
  clear: () => void
}

export function useCart(): CartApi {
  const lines = useSyncExternalStore(subscribe, readLines)
  const add = useCallback((p: Product, size: string | null, q: number) => writeLines(addLine(readLines(), p, size, q)), [])
  const setQuantity = useCallback((key: string, q: number) => writeLines(setLineQuantity(readLines(), key, q)), [])
  const remove = useCallback((key: string) => writeLines(removeLine(readLines(), key)), [])
  const clear = useCallback(() => writeLines([]), [])
  return useMemo(() => ({ lines, add, setQuantity, remove, clear }), [lines, add, setQuantity, remove, clear])
}
