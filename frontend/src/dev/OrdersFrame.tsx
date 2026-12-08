/**
 * /dev/frame/orders?v=…: trang "Đơn của tôi" với dữ liệu giả, nhúng vào /dev/design bằng iframe để bảng (≥ 768px)
 * và danh sách thẻ (< 768px) chạy theo đúng bề rộng khung. Báo chiều cao cho trang cha như ShopFrame.
 */
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import type { StatusFilter } from '@/features/orders/filters'
import { OrdersView } from '@/features/orders/OrdersView'
import type { OrderSummary, Page } from '@/types/api'
import { customer, emptyOrdersPage, myOrdersPage } from './fixtures'

type OrdersVariant = '4' | '4a' | '4b' | '4c' | '4d'

const FRAME_MESSAGE = 'fg-frame-height'
const networkError = 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'

export default function OrdersFrame() {
  const [params] = useSearchParams()
  const v = (params.get('v') ?? '4') as OrdersVariant

  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [page, setPage] = useState(1)
  const [retrying, setRetrying] = useState(false)

  // Lọc giả trên 5 đơn mẫu; số đơn/số trang giữ như API trả khi lọc (ước lượng), đủ để xem bố cục.
  const data = useMemo<Page<OrderSummary>>(() => {
    if (v === '4a') return emptyOrdersPage
    if (status === 'ALL') return { ...myOrdersPage, page: page - 1 }
    const content = myOrdersPage.content.filter((o) => o.status === status)
    return { content, page: 0, size: 10, totalElements: content.length, totalPages: content.length ? 1 : 0 }
  }, [v, status, page])

  useEffect(() => {
    document.title = `Đơn ${v} · FitGear`
    const post = () =>
      window.parent.postMessage({ type: FRAME_MESSAGE, v, height: document.documentElement.scrollHeight }, window.location.origin)
    const ro = new ResizeObserver(post)
    ro.observe(document.body)
    post()
    return () => ro.disconnect()
  }, [v])

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={customer} onLogout={() => toast('Đăng xuất (giả lập).')} activePath="/orders" />
      <OrdersView
        status={status}
        onStatusChange={(s) => {
          setStatus(s)
          setPage(1)
        }}
        page={status === 'ALL' ? page : 1}
        onPageChange={setPage}
        data={data}
        loading={v === '4b'}
        error={v === '4c' ? networkError : null}
        retrying={retrying}
        onRetry={() => {
          setRetrying(true)
          setTimeout(() => setRetrying(false), 1200)
        }}
        polling={data.content.some((o) => o.status === 'PENDING')}
      />
    </div>
  )
}
