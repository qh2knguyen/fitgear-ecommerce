import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, TriangleAlert } from 'lucide-react'
import { useEffect, useId } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { PasswordInput } from '@/components/PasswordInput'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { AuthCard } from './AuthLayout'
import { authMessages, loginSchema, type FieldErrorMap, type LoginValues } from './schemas'
import { useServerFieldErrors } from './useServerFieldErrors'

export interface LoginFormProps {
  onSubmit: (values: LoginValues) => void
  /** Đang gửi: khoá các ô, nút hiện spinner "Đang đăng nhập…". */
  submitting?: boolean
  defaultValues?: Partial<LoginValues>
  /** Lỗi chung (401, mạng…): Alert đỏ ngay trên nút. */
  formError?: string | null
  /** Lỗi theo ô từ server (400 `errors[]`). */
  fieldErrors?: FieldErrorMap<LoginValues>
  /** Bị đẩy về từ 401: Alert vàng đầu thẻ. */
  sessionExpired?: boolean
  /** Vừa đăng ký xong (email điền sẵn): focus ô Mật khẩu. */
  focusPassword?: boolean
  /** Tắt ở /dev/design để trang không tự cuộn tới ô lỗi. */
  focusOnError?: boolean
}

const fieldOrder = ['email', 'password'] as const

/** Form đăng nhập (pages/auth.md). Chỉ trình bày: không gọi API, mọi trạng thái đến từ props. */
export function LoginForm({
  onSubmit,
  submitting = false,
  defaultValues,
  formError,
  fieldErrors,
  sessionExpired = false,
  focusPassword = false,
  focusOnError = true,
}: LoginFormProps) {
  const id = useId()
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched', // validate khi blur (MASTER.md mục 6)
    shouldFocusError: focusOnError,
    defaultValues: { email: '', password: '', ...defaultValues },
  })
  const { errors } = form.formState
  useServerFieldErrors(form, fieldErrors, fieldOrder, focusOnError)

  useEffect(() => {
    if (focusPassword) form.setFocus('password')
    // chỉ khi vào trang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AuthCard
      title="Đăng nhập"
      notice={
        sessionExpired && (
          <Alert variant="warning">
            <TriangleAlert aria-hidden="true" />
            <AlertDescription>{authMessages.sessionExpired}</AlertDescription>
          </Alert>
        )
      }
      footer={
        <>
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-semibold text-price underline-offset-4 hover:underline">
            Đăng ký
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} aria-busy={submitting || undefined}>
        <fieldset disabled={submitting} className="min-w-0">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
              <Input
                aria-required="true"
                id={`${id}-email`}
                type="email"
                inputMode="email"
                autoComplete="username"
                placeholder="you@example.com"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? `${id}-email-error` : undefined}
                {...form.register('email')}
              />
              <FieldError id={`${id}-email-error`} errors={[errors.email]} />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-password`}>Mật khẩu</FieldLabel>
              <PasswordInput
                aria-required="true"
                id={`${id}-password`}
                autoComplete="current-password"
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={errors.password ? `${id}-password-error` : undefined}
                {...form.register('password')}
              />
              <FieldError id={`${id}-password-error`} errors={[errors.password]} />
            </Field>
          </FieldGroup>
        </fieldset>

        <div className="mt-6 grid gap-4">
          {formError && (
            <Alert variant="error">
              <CircleAlert aria-hidden="true" />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </Button>
        </div>
      </form>
    </AuthCard>
  )
}
