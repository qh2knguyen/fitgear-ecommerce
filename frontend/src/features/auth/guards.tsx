import { Navigate, Outlet } from 'react-router-dom'
import { ForbiddenPage } from '@/features/errors/pages'
import { LOGIN_EXPIRED_PATH } from '@/lib/session'
import type { Role } from '@/types/api'
import { useAuth } from './useAuth'

/** Route con chỉ mở khi đã đăng nhập; chưa có phiên → /login, token hết hạn → /login?expired=1 (biến thể 1b). */
export function RequireAuth() {
  const { session, expired } = useAuth()
  if (!session) return <Navigate to={expired ? LOGIN_EXPIRED_PATH : '/login'} replace />
  return <Outlet />
}

/** Route con chỉ mở cho JWT có `role`; đã đăng nhập nhưng sai role → trang 403 (URL giữ nguyên). Đặt bên trong RequireAuth. */
export function RequireRole({ role }: { role: Role }) {
  const { hasRole } = useAuth()
  return hasRole(role) ? <Outlet /> : <ForbiddenPage />
}
