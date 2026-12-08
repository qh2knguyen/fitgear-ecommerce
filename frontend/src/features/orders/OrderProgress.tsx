import { Ban, Check, LoaderCircle, X, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { currentStepIndex, stepStateLabels, type ProgressStep, type StepState } from './detail'

const circle: Record<StepState, { className: string; icon?: LucideIcon; spin?: boolean }> = {
  done: { className: 'border-status-paid-foreground bg-status-paid text-status-paid-foreground', icon: Check },
  current: { className: 'border-status-pending-foreground bg-status-pending text-status-pending-foreground', icon: LoaderCircle, spin: true },
  failed: { className: 'border-status-failed-foreground bg-status-failed text-status-failed-foreground', icon: X },
  cancelled: { className: 'border-status-cancelled-border bg-status-cancelled text-status-cancelled-foreground', icon: Ban },
  upcoming: { className: 'border-border-strong bg-card text-muted-foreground' },
}

/**
 * Thanh tiến trình 3 bước tự dựng (shadcn không có Steps), pages/order-detail.md:
 * `<ol>`, vòng tròn 32px + nhãn + dòng phụ; ngang từ 640px, dọc dưới 640px.
 * Đường nối sau một bước tô xanh khi bước đó đã xong, xám khi chưa.
 */
export function OrderProgress({ steps }: { steps: ProgressStep[] }) {
  const current = currentStepIndex(steps)
  return (
    <ol aria-label="Tiến trình đơn hàng" className="grid gap-0 sm:grid-cols-3">
      {steps.map((step, i) => {
        const { className, icon: Icon, spin } = circle[step.state]
        const last = i === steps.length - 1
        const linkDone = step.state === 'done' && steps[i + 1]?.state !== 'upcoming'
        return (
          <li
            key={step.label}
            aria-current={i === current ? 'step' : undefined}
            className="relative grid grid-cols-[2rem_1fr] gap-x-3 pb-6 last:pb-0 sm:grid-cols-1 sm:justify-items-center sm:gap-y-2 sm:pb-0 sm:text-center"
          >
            {/* Đường nối: dọc (mobile) từ dưới vòng tròn xuống bước sau; ngang (≥ 640px) từ giữa vòng tròn sang bước sau. */}
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-10 bottom-2 left-[15px] w-0.5 sm:top-[15px] sm:right-[calc(-50%+24px)] sm:bottom-auto sm:left-[calc(50%+24px)] sm:h-0.5 sm:w-auto',
                  linkDone ? 'bg-status-paid-foreground' : 'bg-border',
                )}
              />
            )}
            <span
              aria-hidden="true"
              className={cn('relative grid size-8 place-items-center rounded-full border-2 text-sm font-semibold', className)}
            >
              {Icon ? <Icon className={cn('size-4', spin && 'animate-spin')} strokeWidth={2.5} /> : i + 1}
            </span>
            <span className="grid gap-0.5">
              <span className="text-sm font-semibold">
                {step.label}
                <span className="sr-only">, {stepStateLabels[step.state]}</span>
              </span>
              {step.note && <span className="text-xs text-muted-foreground tabular-nums">{step.note}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
