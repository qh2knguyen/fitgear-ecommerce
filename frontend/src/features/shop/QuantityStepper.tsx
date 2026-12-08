import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Bộ đếm số lượng [−] n [+]. `size="sm"` (nút 32px) dùng trong giỏ, mặc định 40px (44px dưới 768px) dùng trên thẻ.
 * `label` là tên nhóm cho trình đọc màn hình ("Số lượng Giày chạy bộ đệm êm").
 */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  label,
  size = 'default',
  disabled = false,
  className,
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max: number
  label: string
  size?: 'default' | 'sm'
  disabled?: boolean
  className?: string
}) {
  const sm = size === 'sm'
  const btnSize = sm ? 'icon-sm' : 'icon'
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('inline-flex shrink-0 items-center rounded-md border border-border-strong bg-card', className)}
    >
      <Button
        type="button"
        variant="ghost"
        size={btnSize}
        className="rounded-r-none"
        aria-label="Giảm số lượng"
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus aria-hidden="true" />
      </Button>
      <span
        aria-live="polite"
        aria-atomic="true"
        className={cn('grid place-items-center text-center font-semibold tabular-nums', sm ? 'w-8 text-sm' : 'w-9 text-base')}
      >
        {value}
      </span>
      <Button
        type="button"
        variant="ghost"
        size={btnSize}
        className="rounded-l-none"
        aria-label="Tăng số lượng"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  )
}
