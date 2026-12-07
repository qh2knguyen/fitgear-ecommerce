import { useId, type ReactNode } from 'react'
import { Wordmark } from '@/components/Wordmark'
import { cn } from '@/lib/utils'

/** Hoạ tiết panel trái (pages/auth.md): lưới chéo 45° cách 32px + 3 thanh chéo dày 12px. Chỉ màu phẳng. */
function BrandPattern() {
  // id riêng cho mỗi lần dùng: /dev/design hiện nhiều khung cùng lúc.
  const gridId = useId()
  return (
    <svg className="absolute inset-x-0 top-0 h-1/2 w-full" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={gridId} width="32" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V32M0 0H32" className="fill-none stroke-header-hover" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${gridId})`} />
      <g transform="translate(-40 300) rotate(-45)">
        <rect x="0" y="0" width="1600" height="12" className="fill-header-pattern" />
        <rect x="0" y="28" width="1600" height="12" className="fill-header-pattern" />
        <rect x="0" y="56" width="1600" height="12" className="fill-header-accent" />
      </g>
    </svg>
  )
}

/**
 * Khung trang /login, /register (pages/auth.md): ≥1024px chia 50/50, 768–1023px 40/60, <768px bỏ panel,
 * wordmark nền sáng phía trên thẻ. Không có header chung.
 */
export function AuthLayout({
  children,
  className,
  embedded = false,
}: {
  children: ReactNode
  className?: string
  /** Đặt trong trang khác (/dev/design): không dùng landmark <main> lồng nhau. */
  embedded?: boolean
}) {
  const Main = embedded ? 'div' : 'main'
  return (
    <div className={cn('grid min-h-dvh md:grid-cols-[2fr_3fr] lg:grid-cols-2', className)}>
      <div className="relative hidden flex-col justify-end overflow-hidden bg-header p-12 md:flex">
        <BrandPattern />
        <div className="relative grid gap-4">
          <Wordmark tone="dark" className="text-5xl" />
          <p className="font-display text-3xl leading-9 font-semibold text-header-foreground">Trang bị cho mọi buổi tập</p>
        </div>
      </div>
      <Main className="flex flex-col items-center bg-background px-4 pt-12 pb-12 md:justify-center md:px-6">
        <Wordmark tone="light" className="mb-8 text-4xl md:hidden" />
        {children}
      </Main>
    </div>
  )
}

/** Thẻ form: rộng tối đa 400px, padding 24px / 32px (≥768px), tiêu đề 24px, dòng phụ cuối thẻ. */
export function AuthCard({
  title,
  notice,
  footer,
  children,
}: {
  title: string
  /** Alert đầu thẻ (vd. hết phiên). */
  notice?: ReactNode
  footer: ReactNode
  children: ReactNode
}) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="w-full max-w-[400px] rounded-lg border bg-card p-6 md:p-8">
      {notice && <div className="mb-6">{notice}</div>}
      <h1 id={titleId} className="mb-6 text-2xl leading-[1.875rem] font-bold">
        {title}
      </h1>
      {children}
      <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
    </section>
  )
}
