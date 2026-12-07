import { Eye, EyeOff } from 'lucide-react'
import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/**
 * Ô mật khẩu có nút hiện/ẩn bên phải (pages/auth.md): ghost icon 32px, `aria-label` + `aria-pressed`.
 * Cho phép dán và để trình quản lý mật khẩu điền (không chặn paste, `autoComplete` do nơi gọi truyền).
 * React 18: forwardRef để react-hook-form `register` gắn được ref (focus ô lỗi đầu tiên).
 */
export const PasswordInput = React.forwardRef<HTMLInputElement, Omit<React.ComponentPropsWithoutRef<'input'>, 'type'>>(
  function PasswordInput({ className, disabled, ...props }, ref) {
    const [visible, setVisible] = React.useState(false)
    return (
      <div className="relative">
        <Input ref={ref} type={visible ? 'text' : 'password'} disabled={disabled} className={cn('pr-11', className)} {...props} />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground enabled:hover:text-foreground enabled:active:scale-100"
          aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </Button>
      </div>
    )
  },
)
