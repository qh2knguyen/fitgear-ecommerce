import { Info, RotateCw, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Money } from '@/components/Money'
import { PaymentStatusBadge } from '@/components/PaymentStatusBadge'
import { ShortId } from '@/components/ShortId'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/format'
import { paymentMethodLabels } from '@/lib/labels'
import type { OrderDetail } from '@/types/api'
import { detailMessages } from './detail'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-sm">{children}</dd>
    </>
  )
}

/**
 * Thẻ "Thanh toán": danh sách mô tả 2 cột Phương thức · Trạng thái · Mã thanh toán · Thời gian · Số tiền.
 * - Payment chưa xử lý xong (`available: true`, không có `status`): Alert xanh, trang tự cập nhật.
 * - Payment không phản hồi (`available: false`, fallback Circuit Breaker): Alert vàng + "Thử lại" **nằm gọn trong thẻ**,
 *   phần còn lại của trang vẫn bình thường, để thấy đây là sự cố cục bộ của một service.
 */
export function PaymentCard({
  order,
  onRetry,
  retrying = false,
}: {
  order: OrderDetail
  onRetry?: () => void
  retrying?: boolean
}) {
  const p = order.payment
  const method = paymentMethodLabels[p.method ?? order.paymentMethod]

  let body: ReactNode
  if (!p.available) {
    body = (
      <Alert variant="warning">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle className="font-medium">{detailMessages.paymentUnavailable}</AlertTitle>
        {onRetry && (
          <AlertDescription>
            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={onRetry} loading={retrying}>
              <RotateCw aria-hidden="true" />
              Thử lại
            </Button>
          </AlertDescription>
        )}
      </Alert>
    )
  } else if (!p.status) {
    body = (
      <div className="grid gap-4">
        <Alert variant="info">
          <Info aria-hidden="true" />
          <AlertTitle className="font-medium">{detailMessages.paymentPending}</AlertTitle>
        </Alert>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3">
          <Row label="Phương thức">{method}</Row>
          <Row label="Trạng thái">
            <PaymentStatusBadge />
          </Row>
          <Row label="Số tiền">
            <Money amount={order.totalAmount} className="font-semibold" />
          </Row>
        </dl>
      </div>
    )
  } else {
    body = (
      <div className="grid gap-4">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3">
          <Row label="Phương thức">{method}</Row>
          <Row label="Trạng thái">
            <PaymentStatusBadge status={p.status} />
          </Row>
          {p.failureReason && <Row label="Lý do">{p.failureReason}</Row>}
          {p.paymentId && (
            <Row label="Mã thanh toán">
              <ShortId id={p.paymentId} />
            </Row>
          )}
          {p.processedAt && (
            <Row label="Thời gian">
              <time dateTime={p.processedAt} className="tabular-nums">
                {formatDateTime(p.processedAt)}
              </time>
            </Row>
          )}
          <Row label="Số tiền">
            <Money amount={p.amount ?? order.totalAmount} className="font-semibold" />
          </Row>
        </dl>
        {p.status === 'REFUNDED' && <p className="text-sm text-muted-foreground">{detailMessages.refunded(order)}</p>}
      </div>
    )
  }

  return (
    <section aria-labelledby="payment-title" className="grid content-start gap-4 rounded-lg border bg-card p-4 md:p-6">
      <h2 id="payment-title" className="font-display text-xl font-semibold">
        Thanh toán
      </h2>
      {body}
    </section>
  )
}
