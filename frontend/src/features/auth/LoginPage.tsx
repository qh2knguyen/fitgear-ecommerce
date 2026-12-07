import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toApiError } from '@/lib/api'
import { login } from './api'
import { AuthLayout } from './AuthLayout'
import { LoginForm } from './LoginForm'
import { authMessages, mapServerFieldErrors, type FieldErrorMap, type LoginValues } from './schemas'
import { homeFor, saveSession } from './session'

/**
 * /login: gọi `POST /auth/login`, dịch lỗi server sang props của LoginForm.
 * Vào từ /register: `location.state.email` (điền sẵn, focus Mật khẩu). Bị đẩy về do 401: `?reason=expired`.
 */
export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const registeredEmail = (location.state as { email?: string } | null)?.email
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrorMap<LoginValues>>()

  useEffect(() => {
    document.title = 'Đăng nhập · FitGear'
  }, [])

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (res) => {
      saveSession(res)
      navigate(homeFor(res.user), { replace: true })
    },
    onError: (err) => {
      const e = toApiError(err)
      if (e.status === 401) return setFormError(authMessages.invalidCredentials)
      const byField = mapServerFieldErrors<LoginValues>(e.errors, ['email', 'password'])
      if (Object.keys(byField).length > 0) return setFieldErrors(byField)
      setFormError(e.message)
    },
  })

  return (
    <AuthLayout>
      <LoginForm
        submitting={mutation.isPending}
        defaultValues={registeredEmail ? { email: registeredEmail } : undefined}
        focusPassword={Boolean(registeredEmail)}
        sessionExpired={params.get('reason') === 'expired'}
        formError={formError}
        fieldErrors={fieldErrors}
        onSubmit={(values) => {
          setFormError(null)
          mutation.mutate(values)
        }}
      />
    </AuthLayout>
  )
}
