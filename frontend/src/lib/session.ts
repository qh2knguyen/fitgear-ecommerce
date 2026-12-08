import type { LoginResponse, Role, User } from '@/types/api'

/** Claims trong JWT do identity-service ký (docs/api.md "JWT"). */
export interface JwtClaims {
  /** userId (UUID). */
  sub: string
  email: string
  roles: Role[]
  iss?: string
  iat?: number
  /** epoch giây. */
  exp: number
}

/**
 * Phiên đăng nhập: token + claims giải mã từ token. `user` dựng từ claims (id, email, roles) cộng `fullName`
 * lấy từ response đăng nhập (JWT không có tên). Frontend chỉ đọc claims để hiện tên và chặn route;
 * chữ ký do từng service kiểm tra.
 */
export interface Session {
  accessToken: string
  claims: JwtClaims
  /** ms, từ `exp`. */
  expiresAt: number
  user: User
}

/** Chỉ lưu token và tên hiển thị; claims luôn giải mã lại từ token. */
interface StoredSession {
  accessToken: string
  fullName: string
}

export const SESSION_KEY = 'fitgear.session'
const KEY = SESSION_KEY

function base64UrlDecode(part: string): string {
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=')
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/** Giải mã phần payload của JWT (không kiểm tra chữ ký). Sai định dạng hoặc thiếu claim bắt buộc → null. */
export function decodeJwt(token: string): JwtClaims | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const c = JSON.parse(base64UrlDecode(payload)) as Partial<JwtClaims>
    if (typeof c.sub !== 'string' || typeof c.exp !== 'number' || !Array.isArray(c.roles)) return null
    return { ...c, sub: c.sub, exp: c.exp, email: c.email ?? '', roles: c.roles }
  } catch {
    return null
  }
}

function toSession(stored: StoredSession): Session | null {
  const claims = decodeJwt(stored.accessToken)
  if (!claims) return null
  return {
    accessToken: stored.accessToken,
    claims,
    expiresAt: claims.exp * 1000,
    user: { id: claims.sub, email: claims.email, roles: claims.roles, fullName: stored.fullName || claims.email },
  }
}

export function saveSession(res: LoginResponse): Session | null {
  const stored: StoredSession = { accessToken: res.accessToken, fullName: res.user.fullName }
  const session = toSession(stored)
  if (session) localStorage.setItem(KEY, JSON.stringify(stored))
  return session
}

export type SessionState = { session: Session } | { session: null; expired: boolean }

/** Đọc phiên từ localStorage. Token hết hạn → `expired: true` (để trang đăng nhập báo "phiên đã hết hạn"). */
export function loadSession(): SessionState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { session: null, expired: false }
    const parsed = JSON.parse(raw) as Partial<StoredSession> & { user?: User }
    if (typeof parsed.accessToken !== 'string') return { session: null, expired: false }
    // Bản lưu của Prompt 3–7 có `user` thay cho `fullName`.
    const session = toSession({ accessToken: parsed.accessToken, fullName: parsed.fullName ?? parsed.user?.fullName ?? '' })
    if (!session) return { session: null, expired: false }
    return session.expiresAt > Date.now() ? { session } : { session: null, expired: true }
  } catch {
    return { session: null, expired: false }
  }
}

/** Token còn hạn trong localStorage (dùng cho interceptor của Axios). */
export function readAccessToken(): string | null {
  const s = loadSession()
  return s.session?.accessToken ?? null
}

export function clearSession() {
  localStorage.removeItem(KEY)
}

export const hasRole = (user: Pick<User, 'roles'> | null | undefined, role: Role) => Boolean(user?.roles.includes(role))

/** Trang đích sau đăng nhập (pages/auth.md): ADMIN → /admin/orders, còn lại → /. */
export function homeFor(user: Pick<User, 'roles'>) {
  return hasRole(user, 'ROLE_ADMIN') ? '/admin/orders' : '/'
}

/** Trang đăng nhập khi bị đẩy về do 401 / token hết hạn: hiện biến thể 1b. */
export const LOGIN_EXPIRED_PATH = '/login?expired=1'
