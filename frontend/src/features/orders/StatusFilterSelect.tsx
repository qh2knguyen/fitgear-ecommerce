import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { orderStatusLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import { statusFilterOrder, type StatusFilter } from './filters'

/**
 * Select "Trạng thái": nhãn tiếng Việt + mã trạng thái của API (mono, xám) để khách và người chấm cùng đọc được.
 * Đổi là lọc ngay, không có nút Lọc (pages/orders.md).
 */
export function StatusFilterSelect({
  value,
  onValueChange,
  className,
}: {
  value: StatusFilter
  onValueChange: (v: StatusFilter) => void
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Label htmlFor="orders-status" className="shrink-0 text-sm font-medium">
        Trạng thái
      </Label>
      <Select value={value} onValueChange={(v) => onValueChange(v as StatusFilter)}>
        <SelectTrigger id="orders-status" className="w-full sm:w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          <SelectItem value="ALL">Tất cả</SelectItem>
          {statusFilterOrder.map((s) => (
            <SelectItem key={s} value={s}>
              {orderStatusLabels[s]}
              <span className="font-mono text-xs text-muted-foreground">{s}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
