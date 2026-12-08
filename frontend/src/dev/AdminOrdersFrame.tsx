/**
 * /dev/frame/admin-orders?v=…: trang "Quản lý đơn hàng" với dữ liệu giả, nhúng vào /dev/design bằng iframe
 * (lưới thẻ thống kê và thanh lọc chạy theo bề rộng khung). Báo chiều cao cho trang cha như ShopFrame.
 * 6 = có dữ liệu (lọc thật trên 8 đơn mẫu, thử User ID của Alice hoặc một UUID lạ để thấy "khớp bộ lọc" rỗng); 6a = đang tải.
 */
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import { AdminOrdersView } from '@/features/admin/AdminOrdersView'
import type { AdminFilters } from '@/features/admin/filters'
import type { OrderSummary, Page } from '@/types/api'
import { admin, adminOrdersPage, adminStats } from './fixtures'

type AdminVariant = '6' | '6a'

const FRAME_MESSAGE = 'fg-frame-height'

export default function AdminOrdersFrame() {
  const [params] = useSearchParams()
  const v = (params.get('v') ?? '6') as AdminVariant

  const [filters, setFilters] = useState<AdminFilters>({ status: 'ALL', userId: '' })
  const [page, setPage] = useState(1)

  // Lọc giả trên các đơn mẫu; không lọc thì giữ số trang/số đơn như API trả (128 đơn, 13 trang) để xem phân trang.
  const data = useMemo<Page<OrderSummary>>(() => {
    if (filters.status === 'ALL' && !filters.userId) return { ...adminOrdersPage, page: page - 1 }
    const content = adminOrdersPage.content.filter(
      (o) => (filters.status === 'ALL' || o.status === filters.status) && (!filters.userId || o.userId === filters.userId),
    )
    return { content, page: 0, size: 10, totalElements: content.length, totalPages: content.length ? 1 : 0 }
  }, [filters, page])

  useEffect(() => {
    document.title = `Admin ${v} · FitGear`
    const post = () =>
      window.parent.postMessage({ type: FRAME_MESSAGE, v, height: document.documentElement.scrollHeight }, window.location.origin)
    const ro = new ResizeObserver(post)
    ro.observe(document.body)
    post()
    return () => ro.disconnect()
  }, [v])

  const loading = v === '6a'

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={admin} onLogout={() => toast('Đăng xuất (giả lập).')} activePath="/admin/orders" />
      <AdminOrdersView
        filters={filters}
        onFiltersChange={(f) => {
          setFilters(f)
          setPage(1)
        }}
        page={page}
        onPageChange={setPage}
        data={loading ? undefined : data}
        loading={loading}
        stats={loading ? undefined : adminStats}
        statsLoading={loading}
        polling={!loading && data.content.some((o) => o.status === 'PENDING')}
      />
    </div>
  )
}
