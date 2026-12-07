import { CircleAlert, RotateCw } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Lỗi API: Alert đỏ với `response.message` và (tuỳ chọn) nút "Thử lại". */
export function ErrorAlert({
  title = 'Đã có lỗi xảy ra',
  message,
  onRetry,
  retrying = false,
  className,
}: {
  title?: string
  message: string
  onRetry?: () => void
  retrying?: boolean
  className?: string
}) {
  return (
    <Alert variant="error" className={cn(className)}>
      <CircleAlert aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        {onRetry && (
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={onRetry} loading={retrying}>
            <RotateCw aria-hidden="true" />
            Thử lại
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}
