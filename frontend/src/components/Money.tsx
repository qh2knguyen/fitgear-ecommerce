import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Số tiền `1.490.000 đ`, chữ số đều nhau (tabular-nums), không ngắt dòng. */
export function Money({ amount, className }: { amount: number; className?: string }) {
  return <span className={cn('whitespace-nowrap tabular-nums', className)}>{formatMoney(amount)}</span>
}
