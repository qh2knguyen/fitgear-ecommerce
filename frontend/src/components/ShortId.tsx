import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { shortId } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * Mã đơn/UUID: 8 ký tự đầu, monospace, UUID đầy đủ trong title; nút sao chép UUID đầy đủ.
 * `inheritSize`: dùng cỡ chữ của phần tử cha (trong tiêu đề) thay vì 14px.
 */
export function ShortId({
  id,
  copyable = true,
  inheritSize = false,
  className,
}: {
  id: string
  copyable?: boolean
  inheritSize?: boolean
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const short = shortId(id)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(t)
  }, [copied])

  async function copy(e: React.MouseEvent) {
    e.stopPropagation() // không kích hoạt click của dòng bảng
    try {
      await navigator.clipboard.writeText(id)
      setCopied(true)
    } catch {
      toast.error('Không sao chép được mã, hãy chọn và sao chép thủ công.')
    }
  }

  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      <span className={cn('font-mono', !inheritSize && 'text-sm')} title={id}>
        {short}
      </span>
      {copyable && (
        <>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground enabled:hover:text-foreground"
            aria-label={`Sao chép mã ${short}`}
            onClick={copy}
          >
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          </Button>
          <span className="sr-only" role="status">
            {copied ? `Đã sao chép mã ${short}` : ''}
          </span>
        </>
      )}
    </span>
  )
}
