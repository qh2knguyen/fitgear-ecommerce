import { Ban, CircleCheck, CircleX, LoaderCircle, Undo2, type LucideIcon } from 'lucide-react'
import { paymentProcessingLabel, paymentStatusLabels } from '@/lib/labels'
import type { PaymentStatus } from '@/types/api'
import { StatusPill, type StatusTone } from './StatusPill'

const config: Record<PaymentStatus, { tone: StatusTone; icon: LucideIcon }> = {
  SUCCESS: { tone: 'paid', icon: CircleCheck },
  FAILED: { tone: 'failed', icon: CircleX },
  REFUNDED: { tone: 'refunded', icon: Undo2 },
  CANCELLED: { tone: 'cancelled', icon: Ban },
}

/** `status` không có = Payment chưa xử lý xong (đơn còn PENDING) → "Đang xử lý". */
export function PaymentStatusBadge({ status, className }: { status?: PaymentStatus; className?: string }) {
  if (!status) {
    return <StatusPill tone="pending" icon={LoaderCircle} spin label={paymentProcessingLabel} className={className} />
  }
  const { tone, icon } = config[status]
  return <StatusPill tone={tone} icon={icon} label={paymentStatusLabels[status]} className={className} />
}
