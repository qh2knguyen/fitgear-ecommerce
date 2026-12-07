import axios from 'axios'
import type { ApiError } from '@/types/api'

/**
 * Mọi request đi qua Gateway (docs/api.md). Khi dev, Vite proxy `/api` → Gateway (vite.config.ts) để tránh CORS
 * và để path API (`/orders`) không trùng route của SPA. Đổi bằng biến `VITE_API_BASE_URL` khi build.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

/** Lỗi đã chuẩn hoá từ axios: `status` (nếu có response), `code`, `message`, `errors[]` (400 VALIDATION_ERROR). */
export interface NormalizedApiError {
  status?: number
  code?: string
  message: string
  errors?: { field: string; message: string }[]
}

export function toApiError(err: unknown): NormalizedApiError {
  if (axios.isAxiosError<ApiError & { errors?: { field: string; message: string }[] }>(err)) {
    const res = err.response
    if (!res) return { message: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.' }
    const body = res.data
    return {
      status: res.status,
      code: body?.code,
      message: body?.message || (res.status >= 500 ? 'Hệ thống đang bận, thử lại sau.' : 'Yêu cầu không hợp lệ.'),
      errors: body?.errors,
    }
  }
  return { message: 'Đã có lỗi xảy ra, thử lại sau.' }
}
