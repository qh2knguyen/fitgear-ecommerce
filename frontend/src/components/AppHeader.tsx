import { LogOut, Menu } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { focusMain } from '@/lib/focus'
import { cn } from '@/lib/utils'
import type { User } from '@/types/api'
import { Wordmark } from './Wordmark'

interface NavItem {
  to: string
  label: string
  /** chỉ "active" khi trùng tuyệt đối (trang chủ). */
  end?: boolean
  admin?: boolean
}

const customerNav: NavItem[] = [
  { to: '/', label: 'Sản phẩm', end: true },
  { to: '/orders', label: 'Đơn của tôi' },
]
const adminNav: NavItem[] = [{ to: '/admin/orders', label: 'Quản lý đơn hàng', admin: true }]

function isActive(item: NavItem, path: string) {
  return item.end ? path === item.to : path === item.to || path.startsWith(`${item.to}/`)
}

function AdminTag() {
  return (
    <span className="rounded-sm border border-header-muted px-1.5 py-0.5 text-xs leading-none font-semibold tracking-wide text-header-foreground uppercase">
      Admin
    </span>
  )
}

/**
 * Header gần đen 64px (MASTER.md mục 6): wordmark, menu theo role, tên người dùng, Đăng xuất.
 * Dưới 768px menu và nút Đăng xuất gom vào một DropdownMenu.
 * `activePath` chỉ dùng ở trang /dev/design để xem trạng thái mục đang chọn.
 */
export function AppHeader({
  user,
  onLogout,
  activePath,
  wide = false,
}: {
  user: Pick<User, 'fullName' | 'roles'>
  onLogout: () => void
  activePath?: string
  /** Trang shop dùng container 1440px (pages/shop.md): header căn lề theo cùng bề rộng. */
  wide?: boolean
}) {
  const location = useLocation()
  const path = activePath ?? location.pathname
  const isAdmin = user.roles.includes('ROLE_ADMIN')
  const nav = isAdmin ? adminNav : customerNav
  const home = isAdmin ? '/admin/orders' : '/'

  const onDark = 'focus-visible:outline-header-accent'

  return (
    <header className="sticky top-0 z-40 h-(--fg-header-h) bg-header text-header-foreground">
      {/* Điểm dừng Tab đầu tiên: bỏ qua logo + menu. Ẩn tới khi được focus bằng bàn phím. */}
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          focusMain()
        }}
        className={cn(
          'sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:inline-flex focus:h-10 focus:items-center',
          'focus:rounded-md focus:bg-primary focus:px-4 focus:text-sm focus:font-semibold focus:text-primary-foreground',
          'focus-visible:outline-2 focus-visible:outline-offset-2',
          onDark,
        )}
      >
        Bỏ qua tới nội dung chính
      </a>
      <div className={cn('mx-auto flex h-full items-center gap-8 px-4 md:px-6', wide ? 'max-w-360' : 'max-w-(--fg-container)')}>
        <Link to={home} aria-label="FitGear, về trang chính" className={cn('rounded-sm outline-offset-4', onDark)}>
          <Wordmark />
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden h-full items-stretch gap-6 md:flex">
          {nav.map((item) => {
            const active = isActive(item, path)
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2 border-y-2 border-transparent text-sm font-medium text-header-muted transition-colors duration-(--fg-duration-fast) ease-out hover:text-header-foreground',
                  onDark,
                  active && 'border-b-header-accent font-semibold text-header-foreground',
                )}
              >
                {item.label}
                {item.admin && <AdminTag />}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-4 md:flex">
          <span className="max-w-48 truncate text-sm text-header-muted" title={user.fullName}>
            {user.fullName}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn('text-header-foreground enabled:hover:bg-header-hover', onDark)}
            onClick={onLogout}
          >
            <LogOut aria-hidden="true" />
            Đăng xuất
          </Button>
        </div>

        <div className="ml-auto md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn('text-header-foreground enabled:hover:bg-header-hover', onDark)}
                aria-label="Mở menu"
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{user.fullName}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {nav.map((item) => {
                const active = isActive(item, path)
                return (
                  <DropdownMenuItem key={item.to} asChild className={cn('min-h-11', active && 'font-semibold')}>
                    <Link to={item.to} aria-current={active ? 'page' : undefined}>
                      {item.label}
                      {item.admin && (
                        <span className="ml-auto rounded-sm border border-border-strong px-1.5 py-0.5 text-xs leading-none font-semibold uppercase">
                          Admin
                        </span>
                      )}
                    </Link>
                  </DropdownMenuItem>
                )
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="min-h-11" onSelect={onLogout}>
                <LogOut aria-hidden="true" />
                Đăng xuất
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
