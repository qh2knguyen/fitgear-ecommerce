import { Dumbbell } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Wordmark FIT·GEAR + icon Dumbbell. `tone="dark"`: trên nền header (GEAR cam #F97316);
 * `tone="light"`: trên nền sáng (GEAR dùng màu chữ cam #C2410C vì cam tươi chỉ 2.80:1 trên trắng).
 */
export function Wordmark({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  const accent = tone === 'dark' ? 'text-header-accent' : 'text-price'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-display text-2xl leading-none font-bold tracking-wide uppercase',
        tone === 'dark' ? 'text-header-foreground' : 'text-foreground',
        className,
      )}
    >
      <Dumbbell className={cn('size-[1.1em] shrink-0', accent)} strokeWidth={2.25} aria-hidden="true" />
      <span>
        Fit<span className={accent}>Gear</span>
      </span>
    </span>
  )
}
