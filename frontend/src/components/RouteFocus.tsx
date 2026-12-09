import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { focusMain } from '@/lib/focus'

/**
 * Đổi trang trong SPA (BrowserRouter không tự làm): cuộn về đầu trang và đưa focus về nội dung chính,
 * để trang mới không mở ở giữa (ví dụ bấm đơn cuối danh sách ở 375px) và trình đọc màn hình biết trang đã đổi.
 * - Chỉ khi đổi `pathname`: đổi bộ lọc/trang/tab qua `?query` giữ nguyên vị trí (các trang tự xử lý).
 * - Bỏ qua Back/Forward (POP): để trình duyệt tự khôi phục vị trí cuộn.
 * - So với pathname trước đó (không dùng cờ "lần đầu") để StrictMode chạy effect hai lần cũng không focus lúc tải trang.
 */
export function RouteFocus() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const prev = useRef(pathname)

  useEffect(() => {
    if (prev.current === pathname) return
    prev.current = pathname
    if (navigationType === 'POP') return
    window.scrollTo(0, 0)
    if (focusMain()) return
    // Trang mới chưa có <main> (chunk lazy còn đang tải): chờ nó xuất hiện, tối đa 5 giây.
    const observer = new MutationObserver(() => {
      if (focusMain()) observer.disconnect()
    })
    observer.observe(document.body, { childList: true, subtree: true })
    const timer = window.setTimeout(() => observer.disconnect(), 5000)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [pathname, navigationType])

  return null
}
