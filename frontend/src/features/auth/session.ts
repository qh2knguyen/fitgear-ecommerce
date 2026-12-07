import { api } from '@/lib/api'
import type { LoginResponse, User } from '@/types/api'

/** Phiên đăng nhập lưu ở localStorage: token + user + thời điểm hết hạn (ms). */
export interface Session {
  accessToken: string
  expiresAt: number
  user: User
}

const KEY = 'fitgear.session'

export function saveSession(res: LoginResponse): Session {
  const session: Session = { accessToken: res.accessToken, expiresAt: Date.now() + res.expiresIn * 1000, user: res.user }
  localStorage.setItem(KEY, JSON.stringify(session))
  return session
}

export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Session
    return s.expiresAt > Date.now() ? s : null
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(KEY)
}

/** Trang đích sau đăng nhập (pages/auth.md): ADMIN → /admin/orders, còn lại → /. */
export function homeFor(user: User) {
  return user.roles.includes('ROLE_ADMIN') ? '/admin/orders' : '/'
}

// Gắn JWT cho mọi request (trừ register/login: chưa có phiên thì không gắn).
api.interceptors.request.use((config) => {
  const s = readSession()
  if (s) config.headers.Authorization = `Bearer ${s.accessToken}`
  return config
})
