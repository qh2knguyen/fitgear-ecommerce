import { z } from 'zod'

/** Thông báo theo pages/auth.md; giới hạn độ dài theo docs/api.md (`POST /auth/register`). */
export const authMessages = {
  emailRequired: 'Vui lòng nhập email.',
  emailInvalid: 'Email không đúng định dạng, ví dụ: ten@email.com',
  emailTaken: 'Email đã được sử dụng.',
  passwordRequired: 'Vui lòng nhập mật khẩu.',
  passwordMin: 'Mật khẩu cần tối thiểu 8 ký tự.',
  passwordMax: 'Mật khẩu tối đa 64 ký tự.',
  confirmRequired: 'Vui lòng nhập lại mật khẩu.',
  confirmMismatch: 'Mật khẩu nhập lại không khớp.',
  fullNameRequired: 'Vui lòng nhập họ tên.',
  fullNameMax: 'Họ tên tối đa 100 ký tự.',
  invalidCredentials: 'Email hoặc mật khẩu không đúng.',
  sessionExpired: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.',
  registered: 'Tạo tài khoản thành công. Mời bạn đăng nhập.',
} as const

// Trống → "Vui lòng nhập email."; có chữ mà sai → lỗi định dạng (pipe chỉ chạy khi bước trước đạt).
const email = z.string().trim().min(1, authMessages.emailRequired).pipe(z.email(authMessages.emailInvalid))

export const loginSchema = z.object({
  email,
  // Đăng nhập chỉ cần có mật khẩu; không gợi ý độ dài.
  password: z.string().min(1, authMessages.passwordRequired),
})

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, authMessages.fullNameRequired).max(100, authMessages.fullNameMax),
    email,
    password: z.string().min(1, authMessages.passwordRequired).min(8, authMessages.passwordMin).max(64, authMessages.passwordMax),
    confirmPassword: z.string().min(1, authMessages.confirmRequired),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: authMessages.confirmMismatch })

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>

/** Lỗi gán vào từng ô (từ server hoặc dựng sẵn cho /dev/design). */
export type FieldErrorMap<T> = Partial<Record<keyof T, string>>

/**
 * `errors[]` của 400 VALIDATION_ERROR có message tiếng Anh (Bean Validation); giao diện phải tiếng Việt,
 * nên dịch theo tên field. Field lạ thì bỏ qua (nơi gọi hiện Alert chung).
 */
const serverFieldMessages: Record<string, string> = {
  email: authMessages.emailInvalid,
  password: authMessages.passwordMin,
  fullName: authMessages.fullNameRequired,
}

export function mapServerFieldErrors<T>(
  errors: { field: string; message: string }[] | undefined,
  fields: readonly (keyof T & string)[],
): FieldErrorMap<T> {
  const out: FieldErrorMap<T> = {}
  for (const e of errors ?? []) {
    const f = fields.find((name) => name === e.field)
    if (f && !out[f]) out[f] = serverFieldMessages[f] ?? e.message
  }
  return out
}
