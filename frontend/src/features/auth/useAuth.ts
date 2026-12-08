import { createContext, useContext } from 'react'
import type { Session } from '@/lib/session'
import type { LoginResponse, Role, User } from '@/types/api'

export interface AuthValue {
  session: Session | null
  user: User | null
  /** Token trong localStorage đã hết hạn lúc mở trang (RequireAuth chuyển tới `/login?expired=1`). */
  expired: boolean
  hasRole: (role: Role) => boolean
  /** Lưu token sau `POST /auth/login`, dọn cache của phiên trước. Token không giải mã được → null. */
  signIn: (res: LoginResponse) => Session | null
  /** Đăng xuất về /login; `expired` = bị đẩy ra do 401 / hết hạn (trang đăng nhập hiện biến thể 1b). */
  signOut: (opts?: { expired?: boolean }) => void
}

export const AuthContext = createContext<AuthValue | null>(null)

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth phải dùng bên trong <AuthProvider>')
  return ctx
}

/** Dùng trong trang đã bọc `RequireAuth`: phiên chắc chắn có. */
export function useSession(): Session {
  const { session } = useAuth()
  if (!session) throw new Error('useSession chỉ dùng trong route bọc <RequireAuth>')
  return session
}
