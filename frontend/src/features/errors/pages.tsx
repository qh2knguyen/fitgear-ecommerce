import { FileQuestionMark, Lock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { clearSession, homeFor, readSession } from '@/features/auth/session'
import { ErrorScreen } from './ErrorScreen'
import { errorMessages } from './messages'

/** Header (nếu đã đăng nhập) + trang chủ theo role: ADMIN → /admin/orders, khách → /. */
function useSessionChrome() {
  const session = readSession()
  const navigate = useNavigate()
  return {
    user: session?.user,
    homeHref: session ? homeFor(session.user) : '/',
    onLogout: () => {
      clearSession()
      navigate('/login', { replace: true })
    },
  }
}

/** 403: đúng phiên đăng nhập nhưng sai role (ví dụ khách mở /admin/orders). */
export function ForbiddenPage() {
  return <ErrorScreen icon={Lock} {...errorMessages.forbidden} {...useSessionChrome()} />
}

/** 404: route không tồn tại. */
export function NotFoundPage() {
  return <ErrorScreen icon={FileQuestionMark} {...errorMessages.notFound} {...useSessionChrome()} />
}
