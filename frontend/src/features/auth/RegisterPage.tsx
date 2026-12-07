import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { toApiError } from '@/lib/api'
import { register } from './api'
import { AuthLayout } from './AuthLayout'
import { RegisterForm } from './RegisterForm'
import { authMessages, mapServerFieldErrors, type FieldErrorMap, type RegisterValues } from './schemas'

/**
 * /register: gọi `POST /auth/register`. 409 EMAIL_ALREADY_EXISTS → ô Email; 400 VALIDATION_ERROR → từng ô;
 * lỗi khác → Alert trên nút. Thành công → toast + /login với email điền sẵn.
 */
export default function RegisterPage() {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrorMap<RegisterValues>>()

  useEffect(() => {
    document.title = 'Tạo tài khoản · FitGear'
  }, [])

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: (user) => {
      toast.success(authMessages.registered)
      navigate('/login', { state: { email: user.email } })
    },
    onError: (err) => {
      const e = toApiError(err)
      if (e.status === 409 && e.code === 'EMAIL_ALREADY_EXISTS') return setFieldErrors({ email: authMessages.emailTaken })
      const byField = mapServerFieldErrors<RegisterValues>(e.errors, ['fullName', 'email', 'password'])
      if (Object.keys(byField).length > 0) return setFieldErrors(byField)
      setFormError(e.message)
    },
  })

  return (
    <AuthLayout>
      <RegisterForm
        submitting={mutation.isPending}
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
