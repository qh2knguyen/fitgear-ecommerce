/**
 * /dev/frame/order-detail?v=…: trang chi tiết đơn với dữ liệu giả, nhúng vào /dev/design bằng iframe
 * (lưới 3 cột từ 1024px, thanh tiến trình dọc dưới 640px, hộp thoại hủy chỉ phủ khung). Báo chiều cao như ShopFrame.
 * Giả lập Saga: hủy đơn PAID → "Đang hoàn tiền" → 2,5 giây sau "Đã hoàn tiền"; 5d bấm "Thử lại" → lấy lại được thanh toán.
 */
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import { changeAnnouncement, detailMessages } from '@/features/orders/detail'
import type { ProductLookup } from '@/features/orders/OrderItemsCard'
import { OrderDetailView } from '@/features/orders/OrderDetailView'
import type { OrderDetail } from '@/types/api'
import { customer, orderDetails, products } from './fixtures'

type DetailVariant = '5' | '5a' | '5b' | '5c' | '5d' | '5e' | '5f' | '5g' | '5h'

const FRAME_MESSAGE = 'fg-frame-height'

const initial: Record<DetailVariant, OrderDetail | undefined> = {
  '5': orderDetails.paid,
  '5a': orderDetails.pending,
  '5b': orderDetails.failed,
  '5c': orderDetails.cancelledRefunded,
  '5d': orderDetails.paymentUnavailable,
  '5e': orderDetails.paid,
  '5f': undefined,
  '5g': undefined,
  '5h': orderDetails.paid,
}

const lookup: ProductLookup = Object.fromEntries(products.map((p) => [p.id, { imageUrl: p.imageUrl, category: p.category }]))

export default function OrderDetailFrame() {
  const [params] = useSearchParams()
  const v = (params.get('v') ?? '5') as DetailVariant

  const [order, setOrder] = useState<OrderDetail | undefined>(initial[v])
  const [announcement, setAnnouncement] = useState('')
  const [cancelOpen, setCancelOpen] = useState(v === '5e')
  const [submitting, setSubmitting] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => {
    document.title = `Chi tiết đơn ${v} · FitGear`
    const post = () =>
      window.parent.postMessage({ type: FRAME_MESSAGE, v, height: document.documentElement.scrollHeight }, window.location.origin)
    const ro = new ResizeObserver(post)
    ro.observe(document.body)
    post()
    const pending = timers.current
    return () => {
      ro.disconnect()
      pending.forEach(clearTimeout)
    }
  }, [v])

  function update(next: OrderDetail) {
    setOrder((prev) => {
      const msg = prev && changeAnnouncement(prev, next)
      if (msg) setAnnouncement(msg)
      return next
    })
  }

  function later(ms: number, fn: () => void) {
    timers.current.push(window.setTimeout(fn, ms))
  }

  function confirmCancel(reason?: string) {
    if (!order) return
    setSubmitting(true)
    later(1200, () => {
      setSubmitting(false)
      setCancelOpen(false)
      const wasPaid = order.status === 'PAID'
      const cancelled: OrderDetail = {
        ...order,
        status: 'CANCELLED',
        cancelReason: reason ?? null,
        payment: wasPaid ? order.payment : { ...order.payment, status: 'CANCELLED', processedAt: new Date().toISOString() },
      }
      update(cancelled)
      toast.success(detailMessages.cancelled(order))
      if (wasPaid && cancelled.payment.available) {
        later(2500, () => update({ ...cancelled, payment: { ...cancelled.payment, status: 'REFUNDED' } }))
      }
    })
  }

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={customer} onLogout={() => toast('Đăng xuất (giả lập).')} activePath="/orders" />
      <OrderDetailView
        order={order}
        loading={v === '5f'}
        notFound={v === '5g'}
        products={lookup}
        backTo="/dev/frame/orders?v=4"
        retrying={retrying}
        onRetry={() => {
          setRetrying(true)
          later(1200, () => {
            setRetrying(false)
            if (order && !order.payment.available) update({ ...order, payment: orderDetails.paid.payment })
          })
        }}
        announcement={announcement}
        cancel={{
          open: cancelOpen,
          onOpenChange: setCancelOpen,
          onConfirm: confirmCancel,
          submitting,
        }}
      />
    </div>
  )
}
