import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { setUnauthorizedHandler } from '@/lib/api'
import { clearSession, hasRole, LOGIN_EXPIRED_PATH, loadSession, saveSession, SESSION_KEY } from '@/lib/session'
import type { LoginResponse } from '@/types/api'
import { AuthContext, type AuthValue } from './useAuth'

/** Phải nằm trong `BrowserRouter` và `QueryClientProvider`. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [state, setState] = useState(loadSession)
  const session = state.session

  const signOut = useCallback(
    ({ expired = false }: { expired?: boolean } = {}) => {
      clearSession()
      setState({ session: null, expired })
      // Không để dữ liệu (đơn hàng…) của phiên này hiện ra cho người đăng nhập sau.
      queryClient.clear()
      navigate(expired ? LOGIN_EXPIRED_PATH : '/login', { replace: true })
    },
    [navigate, queryClient],
  )

  const signIn = useCallback(
    (res: LoginResponse) => {
      const next = saveSession(res)
      queryClient.clear()
      setState(next ? { session: next } : { session: null, expired: false })
      return next
    },
    [queryClient],
  )

  // 401 từ bất kỳ API nào (lib/api.ts): token hết hạn / bị thu hồi.
  useEffect(() => {
    setUnauthorizedHandler(() => signOut({ expired: true }))
  }, [signOut])

  // Hết hạn khi đang mở trang: đăng xuất đúng lúc `exp` thay vì chờ API trả 401.
  useEffect(() => {
    if (!session) return
    const ms = session.expiresAt - Date.now()
    // setTimeout tối đa ~24,8 ngày; token mặc định sống 1 giờ.
    if (ms > 2_147_483_647) return
    const timer = window.setTimeout(() => signOut({ expired: true }), Math.max(ms, 0))
    return () => window.clearTimeout(timer)
  }, [session, signOut])

  // Đăng nhập / đăng xuất ở tab khác.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === SESSION_KEY) setState(loadSession())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      session,
      user: session?.user ?? null,
      expired: session ? false : state.expired,
      hasRole: (role) => hasRole(session?.user, role),
      signIn,
      signOut,
    }),
    [session, state, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
