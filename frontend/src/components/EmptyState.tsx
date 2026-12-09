import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Trạng thái rỗng: icon 32px + một câu + (tuỳ chọn) mô tả và một hành động. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  titleAs: Title = 'p',
  className,
}: {
  icon: LucideIcon
  title: string
  /** Trạng thái rỗng thay cho cả nội dung trang (không có tiêu đề nào khác): dùng `h1`. */
  titleAs?: 'p' | 'h1' | 'h2'
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-4 py-12 text-center', className)}>
      <Icon className="size-8 text-icon-muted" strokeWidth={1.5} aria-hidden="true" />
      <div className="grid gap-1">
        <Title className="font-sans text-base leading-6 font-medium">{title}</Title>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}
