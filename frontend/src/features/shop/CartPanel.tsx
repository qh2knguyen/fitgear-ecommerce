import { CircleAlert, ShoppingCart, Trash2, X } from 'lucide-react'
import { useId } from 'react'
import { EmptyState } from '@/components/EmptyState'
import { Money } from '@/components/Money'
import { ProductImage } from '@/components/ProductImage'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { SheetClose, SheetTitle } from '@/components/ui/sheet'
import { paymentMethodLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { PaymentMethod } from '@/types/api'
import { cartCount, cartTotal, LINE_MAX_QUANTITY, lineKey, type CartLine } from './cart'
import { QuantityStepper } from './QuantityStepper'

const paymentMethods: PaymentMethod[] = ['CREDIT_CARD', 'E_WALLET', 'BANK_TRANSFER']

export interface CartPanelProps {
  lines: CartLine[]
  paymentMethod: PaymentMethod
  onPaymentMethodChange: (m: PaymentMethod) => void
  onQuantityChange: (key: string, quantity: number) => void
  onRemove: (key: string) => void
  onSubmit: () => void
  submitting?: boolean
  /** Lỗi đặt hàng, hiện trong chân giỏ ngay trên nút Đặt hàng. */
  error?: { title: string; message: string } | null
}

/** Mô tả một dòng cho trình đọc màn hình: "Giày chạy bộ đệm êm size 42". */
const lineName = (l: CartLine) => (l.size ? `${l.name} size ${l.size}` : l.name)

function CartRow({
  line,
  disabled,
  onQuantityChange,
  onRemove,
}: {
  line: CartLine
  disabled: boolean
  onQuantityChange: (q: number) => void
  onRemove: () => void
}) {
  return (
    <li className="grid grid-cols-[3.5rem_1fr] gap-3 border-b py-3 last:border-b-0">
      <ProductImage src={line.imageUrl} alt="" category={line.category} className="size-14 rounded-md border [&_svg]:size-6" />
      <div className="grid min-w-0 gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="line-clamp-2 text-sm leading-5 font-semibold">{line.name}</p>
            {line.size && <p className="text-sm text-muted-foreground">Size {line.size}</p>}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="-mt-1 -mr-1 text-muted-foreground enabled:hover:text-danger-text"
            aria-label={`Xoá ${lineName(line)} khỏi giỏ`}
            disabled={disabled}
            onClick={onRemove}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
        <div className="flex items-center justify-between gap-2">
          <QuantityStepper
            size="sm"
            value={line.quantity}
            onChange={onQuantityChange}
            max={LINE_MAX_QUANTITY}
            label={`Số lượng ${lineName(line)}`}
            disabled={disabled}
          />
          <Money amount={line.price * line.quantity} className="text-sm font-semibold" />
        </div>
      </div>
    </li>
  )
}

/**
 * Nội dung giỏ hàng, dùng chung cho cột phải (≥ 1024px) và Sheet (< 1024px).
 * Đầu (tiêu đề + số món) → danh sách dòng (cuộn bên trong) → chân dính đáy (tổng, thanh toán, lỗi, Đặt hàng).
 */
export function CartPanel({
  lines,
  paymentMethod,
  onPaymentMethodChange,
  onQuantityChange,
  onRemove,
  onSubmit,
  submitting = false,
  error,
  inSheet = false,
  className,
}: CartPanelProps & {
  /** Trong Sheet: tiêu đề là SheetTitle (tên của hộp thoại) và có nút đóng. */
  inSheet?: boolean
  className?: string
}) {
  const id = useId()
  const count = cartCount(lines)
  const empty = lines.length === 0
  const titleId = `${id}-title`
  const methodLabelId = `${id}-method`

  const title = (
    <h2 id={titleId} className="text-2xl leading-[1.875rem] font-bold">
      Giỏ hàng
    </h2>
  )

  return (
    <section aria-labelledby={titleId} className={cn('flex min-h-0 flex-col bg-card', className)}>
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3 md:px-6">
        <div className="flex items-baseline gap-3">
          {inSheet ? <SheetTitle asChild>{title}</SheetTitle> : title}
          <span className="text-sm text-muted-foreground tabular-nums">{count} món</span>
        </div>
        {inSheet && (
          <SheetClose asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="Đóng giỏ hàng" className="-mr-2">
              <X className="size-5" aria-hidden="true" />
            </Button>
          </SheetClose>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 md:px-6">
        {empty ? (
          <EmptyState icon={ShoppingCart} title="Giỏ hàng trống." description="Chọn size và bấm Thêm vào giỏ." className="py-10" />
        ) : (
          <ul aria-label="Sản phẩm trong giỏ">
            {lines.map((l) => {
              const key = lineKey(l)
              return (
                <CartRow
                  key={key}
                  line={l}
                  disabled={submitting}
                  onQuantityChange={(q) => onQuantityChange(key, q)}
                  onRemove={() => onRemove(key)}
                />
              )
            })}
          </ul>
        )}
      </div>

      <footer className="grid gap-4 border-t px-4 py-4 md:px-6">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-base font-semibold">Tổng cộng</span>
          <Money amount={cartTotal(lines)} className="font-display text-2xl leading-[1.875rem] font-bold" />
        </div>

        <div className="grid gap-2">
          <p id={methodLabelId} className="text-sm font-medium">
            Phương thức thanh toán
          </p>
          <RadioGroup
            value={paymentMethod}
            onValueChange={(v) => onPaymentMethodChange(v as PaymentMethod)}
            aria-labelledby={methodLabelId}
            disabled={submitting}
            className="gap-0"
          >
            {paymentMethods.map((m) => {
              const itemId = `${id}-${m}`
              return (
                <label
                  key={m}
                  htmlFor={itemId}
                  className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-sm transition-colors duration-(--fg-duration-fast) hover:bg-accent has-disabled:cursor-not-allowed has-disabled:opacity-50"
                >
                  <RadioGroupItem id={itemId} value={m} className="size-5 data-[state=checked]:border-foreground [&_svg]:size-2.5 [&_svg]:fill-foreground [&_svg]:text-foreground" />
                  {paymentMethodLabels[m]}
                </label>
              )
            })}
          </RadioGroup>
        </div>

        {error && (
          <Alert variant="error">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>{error.title}</AlertTitle>
            <AlertDescription>
              <p>{error.message}</p>
            </AlertDescription>
          </Alert>
        )}

        <Button type="button" size="lg" className="w-full" disabled={empty} loading={submitting} onClick={onSubmit}>
          {submitting ? 'Đang đặt hàng…' : 'Đặt hàng'}
        </Button>
      </footer>
    </section>
  )
}
