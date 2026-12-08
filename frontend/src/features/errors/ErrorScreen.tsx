import { House, type LucideIcon } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AppHeader } from '@/components/AppHeader'
import { Wordmark } from '@/components/Wordmark'
import { Button } from '@/components/ui/button'
import type { User } from '@/types/api'

/**
 * Trang lỗi dùng chung cho 403 và 404 (trình bày, nhận props): nội dung căn giữa vùng dưới header,
 * ô icon lucide, mã lỗi lớn (Barlow Condensed), một câu giải thích (h1) và một nút chính "Về trang chủ".
 * Đã đăng nhập thì có header như mọi trang; chưa đăng nhập thì chỉ có wordmark.
 */
export function ErrorScreen({
  code,
  icon: Icon,
  title,
  description,
  homeHref,
  user,
  onLogout,
}: {
  code: string
  icon: LucideIcon
  title: string
  description?: string
  homeHref: string
  user?: Pick<User, 'fullName' | 'roles'>
  onLogout?: () => void
}) {
  useEffect(() => {
    document.title = `${title} · FitGear`
  }, [title])

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {user && <AppHeader user={user} onLogout={onLogout ?? (() => {})} />}
      <main id="main" className="grid flex-1 place-items-center px-4 py-12">
        <div className="grid max-w-md justify-items-center gap-6 text-center">
          {!user && <Wordmark tone="light" className="text-3xl" />}
          <div className="grid justify-items-center gap-4">
            <span className="grid size-16 place-items-center rounded-lg border border-border-strong bg-card">
              <Icon className="size-8 text-icon-muted" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="font-display text-6xl leading-none font-bold tracking-wide text-foreground tabular-nums">{code}</p>
          </div>
          <div className="grid gap-2">
            <h1 className="text-2xl leading-tight font-bold text-balance md:text-3xl">{title}</h1>
            {description && <p className="text-base text-pretty text-muted-foreground">{description}</p>}
          </div>
          <Button asChild>
            <Link to={homeHref}>
              <House aria-hidden="true" />
              Về trang chủ
            </Link>
          </Button>
        </div>
      </main>
    </div>
  )
}
