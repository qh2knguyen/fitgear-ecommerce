import { Filter, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { statusFilterOrder, type StatusFilter } from '@/features/orders/filters'
import { orderStatusLabels } from '@/lib/labels'
import { adminMessages, hasFilter, isUuid, type AdminFilters } from './filters'

const ERROR_ID = 'admin-user-id-error'

/**
 * Thanh lọc trong thẻ bảng (pages/admin-orders.md): Select "Trạng thái" (đổi là lọc ngay) · Input "User ID"
 * (Enter hoặc nút "Lọc" mới áp dụng, kiểm tra UUID trước khi gọi API) · "Lọc" (outline, trang này không có nút cam) · "Xóa lọc".
 * Dưới 768px các ô xếp dọc, rộng hết thẻ.
 */
export function AdminFilterBar({ value, onChange }: { value: AdminFilters; onChange: (f: AdminFilters) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState(value.userId)
  const [error, setError] = useState<string | null>(null)

  // Bộ lọc đổi từ ngoài (bấm thẻ thống kê, Xóa lọc, quay lại trang trước): ô User ID theo URL.
  const [applied, setApplied] = useState(value.userId)
  if (applied !== value.userId) {
    setApplied(value.userId)
    setDraft(value.userId)
    setError(null)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const userId = draft.trim()
    if (userId && !isUuid(userId)) {
      setError(adminMessages.userIdInvalid)
      inputRef.current?.focus()
      return
    }
    setError(null)
    onChange({ ...value, userId: userId.toLowerCase() })
  }

  function clear() {
    setDraft('')
    setError(null)
    onChange({ status: 'ALL', userId: '' })
  }

  const canClear = hasFilter(value) || draft !== ''

  return (
    <form
      role="search"
      aria-label="Lọc đơn hàng"
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-3 border-b p-4 md:flex-row md:flex-wrap md:items-start md:px-6"
    >
      <Field className="md:w-52">
        <FieldLabel htmlFor="admin-status">Trạng thái</FieldLabel>
        <Select value={value.status} onValueChange={(s) => onChange({ ...value, status: s as StatusFilter })}>
          <SelectTrigger id="admin-status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            <SelectItem value="ALL">Tất cả</SelectItem>
            {statusFilterOrder.map((s) => (
              <SelectItem key={s} value={s}>
                {orderStatusLabels[s]}
                <span className="font-mono text-xs text-muted-foreground">{s}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field className="md:max-w-96 md:min-w-72 md:flex-1">
        <FieldLabel htmlFor="admin-user-id">{adminMessages.userIdLabel}</FieldLabel>
        <Input
          ref={inputRef}
          id="admin-user-id"
          name="userId"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            if (error) setError(null)
          }}
          placeholder={adminMessages.userIdPlaceholder}
          autoComplete="off"
          spellCheck={false}
          className="font-mono placeholder:font-sans"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ERROR_ID : undefined}
        />
        <FieldError id={ERROR_ID}>{error}</FieldError>
      </Field>

      <div className="flex gap-2 md:pt-7">
        <Button type="submit" variant="outline" className="max-md:flex-1">
          <Filter aria-hidden="true" />
          {adminMessages.apply}
        </Button>
        <Button type="button" variant="ghost" className="max-md:flex-1" disabled={!canClear} onClick={clear}>
          <X aria-hidden="true" />
          {adminMessages.clear}
        </Button>
      </div>
    </form>
  )
}
