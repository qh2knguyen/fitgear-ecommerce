import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert } from 'lucide-react'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { PasswordInput } from '@/components/PasswordInput'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { AuthCard } from './AuthLayout'
import { registerSchema, type FieldErrorMap, type RegisterValues } from './schemas'
import { useServerFieldErrors } from './useServerFieldErrors'

export interface RegisterFormProps {
  onSubmit: (values: RegisterValues) => void
  /** Đang gửi: khoá các ô, nút hiện spinner "Đang tạo tài khoản…". */
  submitting?: boolean
  defaultValues?: Partial<RegisterValues>
  /** Lỗi chung (mạng, 5xx…): Alert đỏ ngay trên nút. */
  formError?: string | null
  /** Lỗi theo ô từ server: 409 → email, 400 `errors[]` → từng ô. */
  fieldErrors?: FieldErrorMap<RegisterValues>
  /** Tắt ở /dev/design để trang không tự cuộn tới ô lỗi. */
  focusOnError?: boolean
}

const fieldOrder = ['fullName', 'email', 'password', 'confirmPassword'] as const

/** Form đăng ký (pages/auth.md). Chỉ trình bày: không gọi API, mọi trạng thái đến từ props. */
export function RegisterForm({
  onSubmit,
  submitting = false,
  defaultValues,
  formError,
  fieldErrors,
  focusOnError = true,
}: RegisterFormProps) {
  const id = useId()
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched', // validate khi blur (MASTER.md mục 6)
    shouldFocusError: focusOnError,
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '', ...defaultValues },
  })
  const { errors } = form.formState
  useServerFieldErrors(form, fieldErrors, fieldOrder, focusOnError)

  /** aria-describedby: lỗi nếu có, không thì helper (nếu có). */
  const describedBy = (name: keyof RegisterValues, helper = false) =>
    errors[name] ? `${id}-${name}-error` : helper ? `${id}-${name}-helper` : undefined

  return (
    <AuthCard
      title="Tạo tài khoản"
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-semibold text-price underline-offset-4 hover:underline">
            Đăng nhập
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} aria-busy={submitting || undefined}>
        <fieldset disabled={submitting} className="min-w-0">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${id}-fullName`}>Họ tên</FieldLabel>
              <Input
                aria-required="true"
                id={`${id}-fullName`}
                autoComplete="name"
                aria-invalid={errors.fullName ? true : undefined}
                aria-describedby={describedBy('fullName')}
                {...form.register('fullName')}
              />
              <FieldError id={`${id}-fullName-error`} errors={[errors.fullName]} />
            </Field>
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
                aria-describedby={describedBy('email')}
                {...form.register('email')}
              />
              <FieldError id={`${id}-email-error`} errors={[errors.email]} />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-password`}>Mật khẩu</FieldLabel>
              <PasswordInput
                aria-required="true"
                id={`${id}-password`}
                autoComplete="new-password"
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={describedBy('password', true)}
                {...form.register('password')}
              />
              {errors.password ? (
                <FieldError id={`${id}-password-error`} errors={[errors.password]} />
              ) : (
                <FieldDescription id={`${id}-password-helper`}>Tối thiểu 8 ký tự.</FieldDescription>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-confirmPassword`}>Nhập lại mật khẩu</FieldLabel>
              <PasswordInput
                aria-required="true"
                id={`${id}-confirmPassword`}
                autoComplete="new-password"
                aria-invalid={errors.confirmPassword ? true : undefined}
                aria-describedby={describedBy('confirmPassword')}
                {...form.register('confirmPassword')}
              />
              <FieldError id={`${id}-confirmPassword-error`} errors={[errors.confirmPassword]} />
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
            {submitting ? 'Đang tạo tài khoản…' : 'Đăng ký'}
          </Button>
        </div>
      </form>
    </AuthCard>
  )
}
