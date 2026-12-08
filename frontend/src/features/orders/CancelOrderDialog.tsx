import { CircleAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Order } from '@/types/api'
import { detailMessages } from './detail'

/**
 * Hộp xác nhận hủy đơn (Prompt 6): "Hủy đơn này?", câu hoàn tiền chỉ khi PAID, ô lý do không bắt buộc (pages/order-detail.md),
 * nút "Không" (focus mặc định) và "Hủy đơn" (destructive, loading). Nơi gọi quyết định đóng hộp sau khi API trả về,
 * nên nút "Hủy đơn" là nút submit thường, không phải `AlertDialogAction` (tự đóng ngay khi bấm).
 */
export function CancelOrderDialog({
  order,
  open,
  onOpenChange,
  onConfirm,
  submitting = false,
  error,
}: {
  order: Pick<Order, 'id' | 'status' | 'totalAmount' | 'paymentMethod'>
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (reason?: string) => void
  submitting?: boolean
  error?: string | null
}) {
  const [reason, setReason] = useState('')

  function submit(e: FormEvent) {
    e.preventDefault()
    onConfirm(reason.trim() || undefined)
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        if (submitting) return // đang gửi: không cho đóng bằng Esc
        if (!o) setReason('')
        onOpenChange(o)
      }}
    >
      <AlertDialogContent className="bg-card">
        <form onSubmit={submit} className="grid gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl font-bold">{detailMessages.cancelTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {order.status === 'PAID' ? detailMessages.cancelPaid : detailMessages.cancelPending(order as Order)}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="grid gap-1.5">
            <Label htmlFor="cancel-reason">Lý do (không bắt buộc)</Label>
            <Input
              id="cancel-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={255}
              disabled={submitting}
              autoComplete="off"
            />
          </div>

          {error && (
            <Alert variant="error">
              <CircleAlert aria-hidden="true" />
              <AlertDescription>
                <p>{error}</p>
              </AlertDescription>
            </Alert>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>{detailMessages.cancelKeep}</AlertDialogCancel>
            <Button type="submit" variant="destructive" loading={submitting}>
              {submitting ? detailMessages.cancelling : detailMessages.cancel}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
