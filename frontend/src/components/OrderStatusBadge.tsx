import { Ban, CircleCheck, CircleX, LoaderCircle, type LucideIcon } from 'lucide-react'
import { orderStatusLabels } from '@/lib/labels'
import type { OrderStatus } from '@/types/api'
import { StatusPill, type StatusTone } from './StatusPill'

const config: Record<OrderStatus, { tone: StatusTone; icon: LucideIcon; spin?: boolean }> = {
  PENDING: { tone: 'pending', icon: LoaderCircle, spin: true },
  PAID: { tone: 'paid', icon: CircleCheck },
  FAILED: { tone: 'failed', icon: CircleX },
  CANCELLED: { tone: 'cancelled', icon: Ban },
}

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const { tone, icon, spin } = config[status]
  return <StatusPill tone={tone} icon={icon} spin={spin} label={orderStatusLabels[status]} className={className} />
}
