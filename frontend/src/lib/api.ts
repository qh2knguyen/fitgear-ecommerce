import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { clearSession, LOGIN_EXPIRED_PATH, readAccessToken } from '@/lib/session'

/**
 * Mọi request đi qua Gateway (docs/api.md). Khi dev, Vite proxy `/api` → Gateway :8080 và bỏ tiền tố `/api`
 * (vite.config.ts), vừa tránh CORS vừa để path API (`/orders`) không trùng route của SPA.
 * Đổi bằng biến `VITE_API_BASE_URL` khi build.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

/** Lỗi đã chuẩn hoá: `{ code, message, errors? }` theo docs/api.md, thêm `status` khi có response. */
export interface NormalizedApiError {
  status?: number
  code?: string
  message: string
  errors?: { field: string; message: string }[]
}

/** Mọi lỗi từ `api` đều bị đổi thành lớp này (interceptor phía dưới), nên `catch` / `onError` đọc thẳng các field. */
export class ApiRequestError extends Error implements NormalizedApiError {
  readonly status?: number
  readonly code?: string
  readonly errors?: { field: string; message: string }[]

  constructor(e: NormalizedApiError, options?: { cause?: unknown }) {
    super(e.message, options)
    this.name = 'ApiRequestError'
    this.status = e.status
    this.code = e.code
    this.errors = e.errors
  }
}

interface ErrorBody {
  code?: string
  message?: string
  errors?: { field: string; message: string }[]
}

function normalize(err: unknown): NormalizedApiError {
  if (err instanceof ApiRequestError) return err
  if (axios.isAxiosError<ErrorBody>(err)) {
    const res = err.response
    if (!res) return { message: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.' }
    // Gateway / proxy có thể trả body không phải JSON (502, 504): chỉ đọc khi là object.
    const body = res.data && typeof res.data === 'object' ? res.data : undefined
    return {
      status: res.status,
      code: body?.code,
      message: body?.message || (res.status >= 500 ? 'Hệ thống đang bận, thử lại sau.' : 'Yêu cầu không hợp lệ.'),
      errors: body?.errors,
    }
  }
  return { message: 'Đã có lỗi xảy ra, thử lại sau.' }
}

/** Đọc lỗi bất kỳ (của `api` hoặc không) dưới dạng `{ status, code, message, errors }`. */
export function toApiError(err: unknown): NormalizedApiError {
  return normalize(err)
}

// ---------------------------------------------------------------- JWT + 401

/** Request không gửi token (chưa có phiên); 401 ở đây là sai mật khẩu, không phải hết phiên. */
const PUBLIC_PATHS = ['/auth/login', '/auth/register']

let onUnauthorized: () => void = () => {
  clearSession()
  window.location.assign(LOGIN_EXPIRED_PATH)
}

/** AuthProvider đăng ký cách xử lý 401 (xoá phiên, dọn cache, điều hướng trong SPA thay vì tải lại trang). */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = readAccessToken()
  if (token && !PUBLIC_PATHS.includes(config.url ?? '')) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res: AxiosResponse) => res,
  (err: unknown) => {
    const normalized = new ApiRequestError(normalize(err), { cause: err })
    if (normalized.status === 401 && err instanceof AxiosError && !PUBLIC_PATHS.includes(err.config?.url ?? '')) {
      const sent = err.config?.headers?.Authorization
      // Bỏ qua response trễ của một phiên cũ (token gửi đi khác token đang dùng sau khi đăng nhập lại).
      if (!sent || sent === `Bearer ${readAccessToken()}`) onUnauthorized()
    }
    return Promise.reject(normalized)
  },
)
