import { FileQuestionMark, Lock } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { homeFor } from '@/lib/session'
import { ErrorScreen } from './ErrorScreen'
import { errorMessages } from './messages'

/** Header (nếu đã đăng nhập) + trang chủ theo role: ADMIN → /admin/orders, khách → /. */
function useSessionChrome() {
  const { user, signOut } = useAuth()
  return {
    user: user ?? undefined,
    homeHref: user ? homeFor(user) : '/',
    onLogout: () => signOut(),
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
