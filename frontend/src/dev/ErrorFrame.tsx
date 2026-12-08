/**
 * /dev/frame/error?v=…: trang 403 (7: khách đã đăng nhập mở /admin/orders) và 404 (7a: route không tồn tại),
 * nhúng vào /dev/design bằng iframe cao cố định vì trang lỗi chiếm đúng một màn hình.
 */
import { FileQuestionMark, Lock } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ErrorScreen } from '@/features/errors/ErrorScreen'
import { errorMessages } from '@/features/errors/messages'
import { customer } from './fixtures'

export default function ErrorFrame() {
  const [params] = useSearchParams()
  const notFound = params.get('v') === '7a'
  const logout = () => toast('Đăng xuất (giả lập).')

  return notFound ? (
    <ErrorScreen icon={FileQuestionMark} {...errorMessages.notFound} homeHref="/" user={customer} onLogout={logout} />
  ) : (
    <ErrorScreen icon={Lock} {...errorMessages.forbidden} homeHref="/" user={customer} onLogout={logout} />
  )
}
