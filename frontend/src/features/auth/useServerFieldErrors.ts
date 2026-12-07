import { useEffect } from 'react'
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import type { FieldErrorMap } from './schemas'

/**
 * Gán lỗi từ server (409 → Email, 400 `errors[]` → từng ô) vào react-hook-form, focus ô lỗi đầu tiên.
 * Lỗi tự mất khi người dùng sửa ô đó (react-hook-form validate lại).
 */
export function useServerFieldErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  fieldErrors: FieldErrorMap<T> | undefined,
  order: readonly Path<T>[],
  focus: boolean,
) {
  useEffect(() => {
    if (!fieldErrors) return
    let first = true
    for (const name of order) {
      const message = fieldErrors[name as keyof T]
      if (!message) continue
      form.setError(name, { type: 'server', message }, { shouldFocus: focus && first })
      first = false
    }
    // form ổn định; chỉ chạy lại khi có bộ lỗi mới
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldErrors])
}
