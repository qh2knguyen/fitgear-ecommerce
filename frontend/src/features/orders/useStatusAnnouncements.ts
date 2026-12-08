import { useEffect, useRef, useState } from 'react'
import { shortId } from '@/lib/format'
import type { OrderStatus, OrderSummary } from '@/types/api'
import { ordersMessages } from './filters'

/**
 * So trạng thái các đơn giữa hai lần tải của cùng một trang (cùng `key`), trả câu đầy đủ cho vùng `role="status"`:
 * "Đơn 51ab03f2 đã chuyển sang Đã thanh toán." Đổi trang/bộ lọc thì bắt đầu so lại, không đọc gì.
 */
export function useStatusAnnouncements(orders: OrderSummary[] | undefined, key: string): string {
  const prev = useRef<{ key: string; statuses: Map<string, OrderStatus> } | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!orders) return
    const before = prev.current
    prev.current = { key, statuses: new Map(orders.map((o) => [o.id, o.status])) }
    if (!before || before.key !== key) return
    const changed = orders.filter((o) => before.statuses.has(o.id) && before.statuses.get(o.id) !== o.status)
    if (changed.length > 0) {
      setMessage(changed.map((o) => ordersMessages.statusChanged(shortId(o.id), o.status)).join(' '))
    }
  }, [orders, key])

  return message
}
