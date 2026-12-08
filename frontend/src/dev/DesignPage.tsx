/**
 * /dev/design: trang duyệt thiết kế (chỉ có khi import.meta.env.DEV).
 * Mỗi biến thể là một khung có tiêu đề đánh số. Nhóm 0 = nền tảng design system;
 * các nhóm 1–7 là màn hình theo docs/wireframes.md. Nhóm 3 (shop), 4 (đơn của tôi), 5 (chi tiết đơn), 6 (admin) và 7 (403/404)
 * nhúng iframe /dev/frame/shop, /dev/frame/orders, /dev/frame/order-detail, /dev/frame/admin-orders, /dev/frame/error.
 */
import {
  CircleAlert,
  Eye,
  Info as InfoIcon,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  TriangleAlert as WarnIcon,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import { EmptyState } from '@/components/EmptyState'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Money } from '@/components/Money'
import { OrderStatusBadge } from '@/components/OrderStatusBadge'
import { PaymentStatusBadge } from '@/components/PaymentStatusBadge'
import { ProductImage } from '@/components/ProductImage'
import { ShortId } from '@/components/ShortId'
import { Wordmark } from '@/components/Wordmark'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { LoginForm } from '@/features/auth/LoginForm'
import { RegisterForm } from '@/features/auth/RegisterForm'
import { authMessages, type RegisterValues } from '@/features/auth/schemas'
import { categoryLabels, categoryOrder } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { OrderStatus, PaymentStatus } from '@/types/api'
import { contrastRatio, hexOf } from './contrast'
import { admin, customer, orderPaid, products } from './fixtures'

// ---------------------------------------------------------------- Mục lục

interface TocItem {
  id: string
  title: string
}

const toc: { group: string; items: TocItem[] }[] = [
  {
    group: '0. Nền tảng',
    items: [
      { id: 's-0a', title: '0a. Bảng màu' },
      { id: 's-0b', title: '0b. Typography' },
      { id: 's-0c', title: '0c. Badge trạng thái' },
      { id: 's-0d', title: '0d. Nút' },
      { id: 's-0e', title: '0e. Input' },
      { id: 's-0f', title: '0f. Alert' },
      { id: 's-0g', title: '0g. Header — Khách hàng' },
      { id: 's-0h', title: '0h. Header — Admin' },
      { id: 's-0i', title: '0i. Thành phần dùng chung' },
    ],
  },
  {
    group: '1–2. Đăng nhập, đăng ký',
    items: [
      { id: 's-1', title: '1. Đăng nhập' },
      { id: 's-1a', title: '1a. Đăng nhập — Sai mật khẩu' },
      { id: 's-1b', title: '1b. Đăng nhập — Hết phiên' },
      { id: 's-2', title: '2. Đăng ký' },
      { id: 's-2a', title: '2a. Đăng ký — Lỗi validate' },
      { id: 's-2b', title: '2b. Đăng ký — Đang gửi' },
    ],
  },
  {
    group: '3. Sản phẩm + giỏ',
    items: [
      { id: 's-3', title: '3. Tất cả sản phẩm' },
      { id: 's-3a', title: '3a. Tab Giày, đã chọn size' },
      { id: 's-3b', title: '3b. Giỏ rỗng' },
      { id: 's-3c', title: '3c. Đặt hàng lỗi 503' },
      { id: 's-3d', title: '3d. Đang tải' },
      { id: 's-3e', title: '3e. Màn hình 375px' },
    ],
  },
  {
    group: '4. Đơn của tôi',
    items: [
      { id: 's-4', title: '4. Đủ 4 trạng thái' },
      { id: 's-4a', title: '4a. Chưa có đơn' },
      { id: 's-4b', title: '4b. Đang tải' },
      { id: 's-4c', title: '4c. Lỗi tải' },
      { id: 's-4d', title: '4d. Màn hình 375px' },
    ],
  },
  {
    group: '5. Chi tiết đơn',
    items: [
      { id: 's-5', title: '5. Đã thanh toán' },
      { id: 's-5a', title: '5a. Đang xử lý' },
      { id: 's-5b', title: '5b. Thanh toán thất bại' },
      { id: 's-5c', title: '5c. Đã hủy, đã hoàn tiền' },
      { id: 's-5d', title: '5d. Payment không phản hồi' },
      { id: 's-5e', title: '5e. Xác nhận hủy đơn' },
      { id: 's-5f', title: '5f. Đang tải' },
      { id: 's-5g', title: '5g. Không tìm thấy' },
      { id: 's-5h', title: '5h. Màn hình 375px' },
    ],
  },
  {
    group: '6. Quản lý đơn hàng',
    items: [
      { id: 's-6', title: '6. Admin có dữ liệu' },
      { id: 's-6a', title: '6a. Admin đang tải' },
    ],
  },
  {
    group: '7. Trang lỗi',
    items: [
      { id: 's-7', title: '7. 403' },
      { id: 's-7a', title: '7a. 404' },
    ],
  },
]

const titleOf = (id: string) => toc.flatMap((g) => g.items).find((i) => i.id === id)!.title

function Toc() {
  const [active, setActive] = useState<string>(toc[0].items[0].id)

  useEffect(() => {
    const ids = toc.flatMap((g) => g.items.map((i) => i.id))
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <nav aria-label="Mục lục trang thiết kế" className="grid gap-4 text-sm">
      {toc.map((g) => (
        <div key={g.group} className="grid gap-1">
          <p className="px-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{g.group}</p>
          <ul className="grid gap-0.5">
            {g.items.map((i) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  aria-current={active === i.id ? 'location' : undefined}
                  className={cn(
                    'block rounded-md border-l-2 border-transparent px-3 py-1.5 text-muted-foreground transition-colors duration-(--fg-duration-fast) hover:bg-accent hover:text-foreground',
                    active === i.id && 'border-l-primary-hover bg-card font-semibold text-foreground',
                  )}
                >
                  {i.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

// ---------------------------------------------------------------- Khung

function Frame({ id, note, children, bare = false }: { id: string; note?: string; children: ReactNode; bare?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[calc(var(--fg-header-h)+24px)] overflow-hidden rounded-lg border bg-card">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b bg-card px-4 py-3">
        <h2 id={`${id}-title`} className="text-xl font-semibold">
          {titleOf(id)}
        </h2>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </header>
      <div className={cn(!bare && 'bg-background p-4 md:p-6')}>{children}</div>
    </section>
  )
}

/** Tỉ lệ tương phản tính lúc chạy từ biến CSS; đạt/không đạt theo ngưỡng. */
function Ratio({ fg, bg, min = 4.5, label }: { fg: string; bg: string; min?: number; label?: string }) {
  // CSS đã nạp trước khi React render (import trong main.tsx), nên đọc biến được ngay.
  const [ratio] = useState(() => contrastRatio(fg, bg))
  const pass = ratio >= min
  return (
    <span className="flex items-baseline justify-between gap-2 text-xs">
      {label && <span className="text-muted-foreground">{label}</span>}
      <span className="whitespace-nowrap tabular-nums">
        <b className="font-semibold">{ratio.toFixed(2)}:1</b>{' '}
        <span className={pass ? 'text-status-paid-foreground' : 'text-status-failed-foreground'}>
          {pass ? '✓' : '✗'} {min === 0 ? 'trang trí' : `≥ ${min}`}
        </span>
      </span>
    </span>
  )
}

function Hex({ v }: { v: string }) {
  const [hex] = useState(() => hexOf(v))
  return <>{hex}</>
}

// ---------------------------------------------------------------- 0a. Bảng màu

interface Swatch {
  name: string
  bg: string
  fg: string
  checks: { label: string; fg: string; bg: string; min?: number }[]
}

const swatches: Swatch[] = [
  { name: 'Nền trang', bg: '--fg-page', fg: '--fg-text', checks: [
    { label: 'Chữ chính', fg: '--fg-text', bg: '--fg-page' },
    { label: 'Chữ phụ', fg: '--fg-text-muted', bg: '--fg-page' },
    { label: 'Giá / link', fg: '--fg-orange-text', bg: '--fg-page' },
  ] },
  { name: 'Bề mặt (thẻ)', bg: '--fg-surface', fg: '--fg-text', checks: [
    { label: 'Chữ chính', fg: '--fg-text', bg: '--fg-surface' },
    { label: 'Chữ phụ', fg: '--fg-text-muted', bg: '--fg-surface' },
  ] },
  { name: 'Header', bg: '--fg-header', fg: '--fg-header-text', checks: [
    { label: 'Chữ header', fg: '--fg-header-text', bg: '--fg-header' },
    { label: 'Chữ phụ header', fg: '--fg-header-muted', bg: '--fg-header' },
    { label: 'Cam (gạch nav, focus)', fg: '--fg-orange', bg: '--fg-header', min: 3 },
  ] },
  { name: 'Primary (nút cam)', bg: '--primary', fg: '--primary-foreground', checks: [
    { label: 'Chữ tối trên cam', fg: '--primary-foreground', bg: '--primary' },
    { label: 'Chữ trắng (đã loại)', fg: '--fg-surface', bg: '--primary' },
  ] },
  { name: 'Primary hover', bg: '--primary-hover', fg: '--primary-foreground', checks: [
    { label: 'Chữ tối trên cam', fg: '--primary-foreground', bg: '--primary-hover' },
    { label: 'Gạch tab trên trắng', fg: '--primary-hover', bg: '--fg-surface', min: 3 },
  ] },
  { name: 'Giá · ring', bg: '--price', fg: '--fg-surface', checks: [
    { label: 'Giá trên trắng', fg: '--price', bg: '--fg-surface' },
    { label: 'Focus ring trên trang', fg: '--ring', bg: '--fg-page', min: 3 },
  ] },
  { name: 'Viền input', bg: '--input', fg: '--fg-surface', checks: [{ label: 'Trên trắng', fg: '--input', bg: '--fg-surface', min: 3 }] },
  { name: 'Viền thẻ', bg: '--border', fg: '--fg-text', checks: [{ label: 'Trên trắng (chỉ trang trí)', fg: '--border', bg: '--fg-surface', min: 0 }] },
  { name: 'Destructive', bg: '--destructive', fg: '--destructive-foreground', checks: [
    { label: 'Chữ trắng trên đỏ', fg: '--destructive-foreground', bg: '--destructive' },
    { label: 'Chữ lỗi trên trắng', fg: '--fg-danger-text', bg: '--fg-surface' },
  ] },
  { name: 'Alert info', bg: '--alert-info', fg: '--alert-info-foreground', checks: [{ label: 'Chữ', fg: '--alert-info-foreground', bg: '--alert-info' }] },
  { name: 'Alert warning', bg: '--alert-warning', fg: '--alert-warning-foreground', checks: [{ label: 'Chữ', fg: '--alert-warning-foreground', bg: '--alert-warning' }] },
  { name: 'Alert error', bg: '--alert-error', fg: '--alert-error-foreground', checks: [{ label: 'Chữ', fg: '--alert-error-foreground', bg: '--alert-error' }] },
]

function Colors() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-4">
      {swatches.map((s) => (
        <div key={s.name} className="overflow-hidden rounded-lg border bg-card">
          <div className="flex h-16 items-center border-b px-4 text-sm font-semibold" style={{ background: `var(${s.bg})`, color: `var(${s.fg})` }}>
            <Hex v={s.bg} />
          </div>
          <div className="grid gap-1 px-4 py-3">
            <p className="text-sm font-semibold">
              {s.name} <code className="font-mono text-xs font-normal text-muted-foreground">{s.bg}</code>
            </p>
            {s.checks.map((c) => (
              <Ratio key={c.label} label={c.label} fg={c.fg} bg={c.bg} min={c.min} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- 0b. Typography

const typeScale: { meta: string; className: string; sample: ReactNode }[] = [
  { meta: '4xl 36/44 · Condensed 700', className: 'font-display text-4xl leading-11 font-bold', sample: 'Trang bị cho mọi buổi tập' },
  { meta: '3xl 30/36 · Condensed 700 · H1', className: 'font-display text-3xl leading-9 font-bold', sample: 'Đơn của tôi' },
  { meta: '2xl 24/30 · Condensed 700 · H2', className: 'font-display text-2xl leading-[1.875rem] font-bold', sample: <>Tổng cộng: <Money amount={2390000} /></> },
  { meta: 'xl 20/28 · Condensed 600', className: 'font-display text-xl leading-7 font-semibold', sample: 'Thông tin thanh toán' },
  { meta: 'lg 18/28 · Barlow 600', className: 'text-lg leading-7 font-semibold', sample: 'Áo thun tập gym thoáng khí' },
  { meta: 'base 16/24 · Barlow 400', className: 'text-base leading-6', sample: 'Quý khách vui lòng chọn size trước khi thêm sản phẩm vào giỏ hàng. Trạng thái đơn tự cập nhật sau vài giây.' },
  { meta: 'sm 14/20 · Barlow 400', className: 'text-sm leading-5', sample: 'Đế EVA êm chân, mũ giày dệt thoáng khí · Ngày tạo 09/12/2026 10:00' },
  { meta: 'xs 12/16 · Barlow 600 HOA', className: 'text-xs leading-4 font-semibold tracking-wide text-muted-foreground uppercase', sample: 'Giày · Dụng cụ tập · Phụ kiện' },
  { meta: 'Dấu chồng (line-height 1.2)', className: 'font-display text-3xl leading-[1.2] font-bold', sample: 'Ổn định · Ậm ừ · Hữu ích · Kỹ thuật · ĐƠN ĐÃ HỦY' },
  { meta: 'mono · mã đơn', className: 'font-mono text-sm', sample: '7d9e4a1c' },
]

function Typography() {
  return (
    <div className="divide-y rounded-lg border bg-card px-4 md:px-6">
      {typeScale.map((t) => (
        <div key={t.meta} className="grid gap-1 py-3 md:grid-cols-[13rem_1fr] md:items-baseline md:gap-4">
          <span className="font-mono text-xs text-muted-foreground">{t.meta}</span>
          <span className={t.className}>{t.sample}</span>
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- 0c. Badge

const orderStatuses: { status: OrderStatus; tone: string }[] = [
  { status: 'PENDING', tone: 'pending' },
  { status: 'PAID', tone: 'paid' },
  { status: 'FAILED', tone: 'failed' },
  { status: 'CANCELLED', tone: 'cancelled' },
]
const paymentStatuses: { status?: PaymentStatus; tone: string }[] = [
  { status: 'SUCCESS', tone: 'paid' },
  { status: 'FAILED', tone: 'failed' },
  { status: 'REFUNDED', tone: 'refunded' },
  { status: 'CANCELLED', tone: 'cancelled' },
  { status: undefined, tone: 'pending' },
]

function BadgeTable({ title, rows }: { title: string; rows: { code: string; badge: ReactNode; tone: string }[] }) {
  return (
    <div className="min-w-0 overflow-x-auto rounded-lg border bg-card">
      <h3 className="border-b px-4 py-3 text-lg font-semibold">{title}</h3>
      <table className="w-full min-w-[24rem] text-sm">
        <thead>
          <tr className="text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <th scope="col" className="px-4 py-2 font-semibold">Giá trị</th>
            <th scope="col" className="px-4 py-2 font-semibold">Tag</th>
            <th scope="col" className="px-4 py-2 text-right font-semibold">Tương phản</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r) => (
            <tr key={r.code}>
              <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{r.code}</td>
              <td className="px-4 py-2.5">{r.badge}</td>
              <td className="px-4 py-2.5">
                <Ratio fg={`--status-${r.tone}-foreground`} bg={`--status-${r.tone}`} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Badges() {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <BadgeTable
        title="Trạng thái đơn"
        rows={orderStatuses.map((s) => ({ code: s.status, tone: s.tone, badge: <OrderStatusBadge status={s.status} /> }))}
      />
      <BadgeTable
        title="Trạng thái thanh toán"
        rows={paymentStatuses.map((s) => ({ code: s.status ?? '(chưa có)', tone: s.tone, badge: <PaymentStatusBadge status={s.status} /> }))}
      />
    </div>
  )
}

// ---------------------------------------------------------------- 0d. Nút

const buttonRows: { name: string; variant: 'default' | 'outline' | 'destructive' | 'link' | 'ghost'; label: string; busy: string; icon?: ReactNode }[] = [
  { name: 'primary', variant: 'default', label: 'Đặt hàng', busy: 'Đang đặt hàng…', icon: <ShoppingCart aria-hidden="true" /> },
  { name: 'outline', variant: 'outline', label: 'Thêm vào giỏ', busy: 'Đang thêm…', icon: <Plus aria-hidden="true" /> },
  { name: 'destructive', variant: 'destructive', label: 'Hủy đơn', busy: 'Đang hủy…', icon: <Trash2 aria-hidden="true" /> },
  { name: 'ghost', variant: 'ghost', label: 'Xem', busy: 'Đang mở…', icon: <Eye aria-hidden="true" /> },
  { name: 'link', variant: 'link', label: 'Chưa có tài khoản? Đăng ký', busy: 'Đang chuyển…' },
]

function Buttons() {
  const [busy, setBusy] = useState(false)
  function demo() {
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      toast.success('Đã đặt hàng (giả lập).')
    }, 1500)
  }

  return (
    <div className="grid gap-6">
      <div className="divide-y rounded-lg border bg-card">
        <p className="px-4 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Mỗi hàng: mặc định · có icon · khoá · đang tải
        </p>
        {buttonRows.map((r) => (
          <div key={r.name} className="grid gap-2 px-4 py-3 md:grid-cols-[7rem_1fr] md:items-center">
            <span className="font-mono text-xs text-muted-foreground">{r.name}</span>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant={r.variant}>{r.label}</Button>
              {r.icon && (
                <Button variant={r.variant}>
                  {r.icon}
                  {r.label}
                </Button>
              )}
              <Button variant={r.variant} disabled>
                {r.label}
              </Button>
              <Button variant={r.variant} loading>
                {r.busy}
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button size="sm" variant="outline">Nhỏ (32px)</Button>
        <Button variant="outline">Mặc định (40px)</Button>
        <Button size="lg" variant="outline">Lớn (44px)</Button>
        <Button size="icon-sm" variant="ghost" aria-label="Xoá khỏi giỏ">
          <Trash2 aria-hidden="true" />
        </Button>
        <Button size="icon" variant="outline" aria-label="Thêm một">
          <Plus aria-hidden="true" />
        </Button>
        <Button onClick={demo} loading={busy}>
          <ShoppingCart aria-hidden="true" />
          {busy ? 'Đang đặt hàng…' : 'Bấm thử: Đặt hàng'}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Rê chuột để xem hover, bấm Tab để xem focus ring. Nút cao 44px khi màn hình dưới 768px.</p>
    </div>
  )
}

// ---------------------------------------------------------------- 0e. Input

function Field({
  id,
  label,
  required,
  helper,
  error,
  children,
}: {
  id: string
  label: string
  required?: boolean
  helper?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-sm font-medium">
        {label}
        {required && (
          <span className="text-danger-text" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="flex items-center gap-1 text-sm text-danger-text">
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        helper && (
          <p id={`${id}-msg`} className="text-sm text-muted-foreground">
            {helper}
          </p>
        )
      )}
    </div>
  )
}

function Inputs() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="grid gap-4 rounded-lg border bg-card p-4 md:p-6">
        <Field id="dd-email" label="Email" required>
          <Input id="dd-email" type="email" autoComplete="email" placeholder="ten@email.com" required />
        </Field>
        <Field id="dd-pw" label="Mật khẩu" required helper="Tối thiểu 8 ký tự.">
          <Input id="dd-pw" type="password" autoComplete="new-password" defaultValue="matkhau123" aria-describedby="dd-pw-msg" required />
        </Field>
        <Field id="dd-email-err" label="Email (có lỗi)" required error="Email không đúng định dạng, ví dụ: ten@email.com">
          <Input id="dd-email-err" type="email" defaultValue="alice@fitgear" aria-invalid="true" aria-describedby="dd-email-err-msg" required />
        </Field>
      </div>
      <div className="grid content-start gap-4 rounded-lg border bg-card p-4 md:p-6">
        <Field id="dd-uid" label="User ID" helper="UUID đầy đủ của người mua.">
          <Input id="dd-uid" className="font-mono" placeholder="UUID người mua" aria-describedby="dd-uid-msg" />
        </Field>
        <Field id="dd-dis" label="Khoá (disabled)">
          <Input id="dd-dis" disabled defaultValue="Không sửa được" />
        </Field>
        <Field id="dd-ro" label="Chỉ đọc (read-only)">
          <Input id="dd-ro" readOnly defaultValue={customer.email} />
        </Field>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- 0f. Alert

function Alerts() {
  const [retrying, setRetrying] = useState(false)
  return (
    <div className="grid gap-4">
      <Alert variant="info">
        <InfoIcon aria-hidden="true" />
        <AlertTitle>Đơn đang chờ thanh toán</AlertTitle>
        <AlertDescription>Trạng thái tự cập nhật mỗi 3 giây, bạn không cần tải lại trang.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <WarnIcon aria-hidden="true" />
        <AlertTitle>Không lấy được thông tin thanh toán</AlertTitle>
        <AlertDescription>Dịch vụ thanh toán đang chậm, đang thử lại… Thông tin đơn hàng vẫn hiển thị bình thường.</AlertDescription>
      </Alert>
      <Alert variant="error">
        <CircleAlert aria-hidden="true" />
        <AlertTitle>Thanh toán thất bại</AlertTitle>
        <AlertDescription>Lý do: Card declined (simulated)</AlertDescription>
      </Alert>
      <ErrorAlert
        title="Không tải được danh sách đơn"
        message="Hệ thống đang bận, thử lại sau."
        retrying={retrying}
        onRetry={() => {
          setRetrying(true)
          setTimeout(() => setRetrying(false), 1500)
        }}
      />
    </div>
  )
}

// ---------------------------------------------------------------- 0i. Thành phần dùng chung

function Shared() {
  const samples = categoryOrder.map((c) => products.find((p) => p.category === c)!)
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid content-start gap-3 rounded-lg border bg-card p-4 md:p-6">
          <h3 className="text-lg font-semibold">Money</h3>
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
            {[120000, 1490000, orderPaid.totalAmount, 128450000].map((n) => (
              <div key={n} className="contents">
                <dt className="font-mono text-xs text-muted-foreground">{n}</dt>
                <dd className="text-right">
                  <Money amount={n} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="font-display text-2xl font-bold text-price">
            <Money amount={1490000} />
          </p>
        </div>
        <div className="grid content-start gap-3 rounded-lg border bg-card p-4 md:p-6">
          <h3 className="text-lg font-semibold">ShortId</h3>
          <p className="text-sm">
            Đơn <ShortId id={orderPaid.id} />
          </p>
          <p className="text-sm">
            User <ShortId id={customer.id} />
          </p>
          <p className="text-sm">
            Không có nút copy: <ShortId id={orderPaid.id} copyable={false} />
          </p>
          <Wordmark tone="light" className="mt-2" />
        </div>
      </div>

      <div className="grid gap-3">
        <h3 className="text-lg font-semibold">ProductImage — ảnh chưa có, ô thay thế theo danh mục (giữ tỉ lệ 1:1)</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {samples.map((p) => (
            <figure key={p.id} className="overflow-hidden rounded-lg border bg-card">
              <ProductImage src={p.imageUrl} alt={p.name} category={p.category} className="border-b" />
              <figcaption className="grid gap-0.5 p-3 text-sm">
                <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{categoryLabels[p.category]}</span>
                <span className="font-semibold">{p.name}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-card">
          <EmptyState
            icon={Package}
            title="Bạn chưa có đơn nào."
            action={
              <Button size="sm" variant="outline">
                Xem sản phẩm
              </Button>
            }
          />
        </div>
        <div className="rounded-lg border bg-card">
          <EmptyState icon={ShoppingCart} title="Giỏ hàng trống." description="Chọn size và bấm Thêm vào giỏ." />
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- 1–2. Đăng nhập, đăng ký

/** Cả trang auth trong khung, cao cố định thay cho min-h-dvh. */
function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <AuthLayout embedded className="min-h-[44rem]">
      {children}
    </AuthLayout>
  )
}

const fakeSubmit = (what: string) => () => toast(`${what} (giả lập).`)

const registerFilled: RegisterValues = {
  fullName: 'Alice Nguyen',
  email: customer.email,
  password: 'matkhau123',
  confirmPassword: 'matkhau12',
}

// ---------------------------------------------------------------- 3–4. Trang nhúng iframe

/**
 * Trang chạy trong iframe (/dev/frame/shop?v=…, /dev/frame/orders?v=…) để media query theo đúng bề rộng của "cửa sổ" giả.
 * Mặc định cửa sổ rộng 1280px (lưới 4 cột + cột giỏ) rồi thu nhỏ cho vừa khung; chiều cao tự giãn theo nội dung
 * (trang con báo qua postMessage). Truyền `width` + `height` để có khung thiết bị cố định, không thu nhỏ (375 × 812).
 */
const embedTitles = {
  shop: 'Sản phẩm',
  orders: 'Đơn của tôi',
  'order-detail': 'Chi tiết đơn',
  'admin-orders': 'Quản lý đơn hàng',
  error: 'Lỗi',
} as const

function PageEmbed({
  page = 'shop',
  v,
  width,
  height,
}: {
  page?: keyof typeof embedTitles
  v: string
  width?: number
  height?: number
}) {
  const ref = useRef<HTMLIFrameElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const virtualWidth = width ?? 1280
  const [autoHeight, setAutoHeight] = useState(900)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    if (height) return
    const onMessage = (e: MessageEvent<{ type?: string; height?: number }>) => {
      if (e.origin !== window.location.origin || e.source !== ref.current?.contentWindow) return
      if (e.data?.type === 'fg-frame-height' && e.data.height) setAutoHeight(e.data.height)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [height])

  useEffect(() => {
    const box = boxRef.current
    if (!box || width) return
    const ro = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / virtualWidth)))
    ro.observe(box)
    return () => ro.disconnect()
  }, [width, virtualWidth])

  const h = height ?? autoHeight
  return (
    <div ref={boxRef} className="overflow-hidden" style={{ height: h * scale }}>
      <iframe
        ref={ref}
        src={`/dev/frame/${page}?v=${v}`}
        title={`Xem trước trang ${embedTitles[page]}, biến thể ${v}`}
        loading="lazy"
        className={cn('block origin-top-left border-0 bg-background', width && 'mx-auto rounded-lg border')}
        style={{ width: virtualWidth, height: h, transform: scale < 1 ? `scale(${scale})` : undefined }}
      />
    </div>
  )
}

// ---------------------------------------------------------------- Trang

export default function DesignPage() {
  const logout = () => toast('Đăng xuất (giả lập).')

  useEffect(() => {
    document.title = 'Thiết kế · FitGear'
  }, [])

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={customer} onLogout={logout} activePath="/" />
      <div className="mx-auto grid max-w-(--fg-container) gap-8 px-4 py-8 md:px-6 lg:grid-cols-[15rem_1fr]">
        <aside className="lg:sticky lg:top-[calc(var(--fg-header-h)+24px)] lg:self-start">
          <p className="mb-1 font-display text-2xl font-bold">Design system</p>
          <p className="mb-4 text-sm text-muted-foreground">Nguồn: MASTER.md · tokens.css</p>
          <Toc />
        </aside>

        <main className="grid min-w-0 gap-8">
          <Frame id="s-0a" note="Tỉ lệ tính lúc chạy từ biến CSS. Chữ ≥ 4.5:1; viền input, ring, gạch tab ≥ 3:1.">
            <Colors />
          </Frame>
          <Frame id="s-0b" note="Barlow Condensed (tiêu đề) + Barlow (thân chữ), @fontsource, có tiếng Việt.">
            <Typography />
          </Frame>
          <Frame id="s-0c" note="Pill: nền nhạt + chữ đậm + icon + chữ. PENDING xoay (tắt khi giảm chuyển động).">
            <Badges />
          </Frame>
          <Frame id="s-0d">
            <Buttons />
          </Frame>
          <Frame id="s-0e" note="Label thật, lỗi dưới ô nối bằng aria-describedby, chữ 16px.">
            <Inputs />
          </Frame>
          <Frame id="s-0f">
            <Alerts />
          </Frame>
          <Frame id="s-0g" note="Đang ở “Đơn của tôi”. Dưới 768px menu và Đăng xuất gom vào nút Menu." bare>
            <div className="relative [&>header]:static">
              <AppHeader user={customer} onLogout={logout} activePath="/orders" />
            </div>
          </Frame>
          <Frame id="s-0h" note="Menu chỉ có “Quản lý đơn hàng” + nhãn Admin." bare>
            <div className="relative [&>header]:static">
              <AppHeader user={admin} onLogout={logout} activePath="/admin/orders" />
            </div>
          </Frame>
          <Frame id="s-0i" note="Money, ShortId, ProductImage, EmptyState.">
            <Shared />
          </Frame>

          <Frame id="s-1" note="Bấm Đăng nhập khi để trống, hoặc nhập sai định dạng rồi rời ô, để xem lỗi dưới ô." bare>
            <AuthFrame>
              <LoginForm onSubmit={fakeSubmit('Đăng nhập')} />
            </AuthFrame>
          </Frame>
          <Frame id="s-1a" note="401: Alert đỏ ngay trên nút, giữ nguyên email và mật khẩu." bare>
            <AuthFrame>
              <LoginForm
                onSubmit={fakeSubmit('Đăng nhập')}
                defaultValues={{ email: customer.email, password: 'matkhau-sai' }}
                formError={authMessages.invalidCredentials}
              />
            </AuthFrame>
          </Frame>
          <Frame id="s-1b" note="Bị đẩy về từ 401 (/login?reason=expired): Alert vàng đầu thẻ." bare>
            <AuthFrame>
              <LoginForm onSubmit={fakeSubmit('Đăng nhập')} sessionExpired />
            </AuthFrame>
          </Frame>
          <Frame id="s-2" note="Mật khẩu có gợi ý dưới ô; nút mắt hiện/ẩn mật khẩu." bare>
            <AuthFrame>
              <RegisterForm onSubmit={fakeSubmit('Đăng ký')} />
            </AuthFrame>
          </Frame>
          <Frame id="s-2a" note="409 EMAIL_ALREADY_EXISTS gán vào ô Email; nhập lại không khớp (client)." bare>
            <AuthFrame>
              <RegisterForm
                onSubmit={fakeSubmit('Đăng ký')}
                defaultValues={registerFilled}
                fieldErrors={{ email: authMessages.emailTaken, confirmPassword: authMessages.confirmMismatch }}
                focusOnError={false}
              />
            </AuthFrame>
          </Frame>
          <Frame id="s-2b" note="Khoá các ô và nút, spinner + “Đang tạo tài khoản…”." bare>
            <AuthFrame>
              <RegisterForm
                onSubmit={fakeSubmit('Đăng ký')}
                defaultValues={{ ...registerFilled, confirmPassword: registerFilled.password }}
                submitting
              />
            </AuthFrame>
          </Frame>

          <Frame id="s-3" note="iframe cửa sổ 1280px thu nhỏ vừa khung: lưới 4 cột + cột giỏ sticky. Thử chọn size, thêm, đặt hàng." bare>
            <PageEmbed v="3" />
          </Frame>
          <Frame id="s-3a" note="?category=FOOTWEAR; thẻ “Giày chạy bộ đệm êm” đã chọn size 42, thẻ còn lại khoá nút." bare>
            <PageEmbed v="3a" />
          </Frame>
          <Frame id="s-3b" note="“Giỏ hàng trống.”, Đặt hàng khoá." bare>
            <PageEmbed v="3b" />
          </Frame>
          <Frame id="s-3c" note="503 IDENTITY_UNAVAILABLE: Alert đỏ trong chân giỏ, trên nút; giỏ giữ nguyên." bare>
            <PageEmbed v="3c" />
          </Frame>
          <Frame id="s-3d" note="8 thẻ skeleton trong lưới; tab và giỏ vẫn dùng được." bare>
            <PageEmbed v="3d" />
          </Frame>
          <Frame id="s-3e" note="iframe 375 × 812, cuộn bên trong. Bấm nút nổi “Giỏ hàng · 3” để mở Sheet.">
            <PageEmbed v="3e" width={375} height={812} />
          </Frame>

          <Frame id="s-4" note="iframe cửa sổ 1280px: 5 dòng đủ PENDING, PAID, FAILED, CANCELLED; có PENDING nên hiện “Tự cập nhật mỗi 3 giây”. Thử lọc, đổi trang, bấm cả dòng hoặc Tab tới “Xem”." bare>
            <PageEmbed page="orders" v="4" />
          </Frame>
          <Frame id="s-4a" note="EmptyState + nút primary “Mua sắm ngay” (→ /). Lọc ra rỗng thì câu theo trạng thái + nút “Xem tất cả đơn”." bare>
            <PageEmbed page="orders" v="4a" />
          </Frame>
          <Frame id="s-4b" note="5 dòng skeleton 40px khớp độ rộng cột, thanh phân trang skeleton, aria-busy trên thẻ." bare>
            <PageEmbed page="orders" v="4b" />
          </Frame>
          <Frame id="s-4c" note="ErrorAlert trong thẻ với response.message; “Thử lại” quay rồi giữ lỗi (giả lập)." bare>
            <PageEmbed page="orders" v="4c" />
          </Frame>
          <Frame id="s-4d" note="iframe 375 × 812: bảng đổi thành danh sách thẻ, mỗi đơn là một link cao ≥ 64px.">
            <PageEmbed page="orders" v="4d" width={375} height={812} />
          </Frame>

          <Frame id="s-5" note="PAID: cả 3 bước xong, thẻ Thanh toán đủ 5 dòng. Bấm “Hủy đơn” → xác nhận → “Đang hoàn tiền” → 2,5 giây sau “Đã hoàn tiền” (giả lập Saga)." bare>
            <PageEmbed page="order-detail" v="5" />
          </Frame>
          <Frame id="s-5a" note="PENDING: bước 2 đang chạy, thẻ Thanh toán là Alert xanh; trang thật tự làm mới mỗi 2 giây." bare>
            <PageEmbed page="order-detail" v="5a" />
          </Frame>
          <Frame id="s-5b" note="FAILED: bước 2 lỗi, Alert đỏ với lý do từ backend trong thẻ Tiến trình; không có nút hủy." bare>
            <PageEmbed page="order-detail" v="5b" />
          </Frame>
          <Frame id="s-5c" note="CANCELLED + REFUNDED: bước 3 “Đã hủy” màu xám, dòng “Lý do hủy”; không có nút hủy." bare>
            <PageEmbed page="order-detail" v="5c" />
          </Frame>
          <Frame id="s-5d" note="Circuit Breaker mở (payment.available = false): chỉ thẻ Thanh toán là Alert vàng + “Thử lại”, phần còn lại bình thường. Bấm “Thử lại” để lấy lại." bare>
            <PageEmbed page="order-detail" v="5d" />
          </Frame>
          <Frame id="s-5e" note="Hộp thoại mở sẵn (đơn PAID): câu hoàn tiền, ô lý do, “Không” được focus mặc định." bare>
            <PageEmbed page="order-detail" v="5e" />
          </Frame>
          <Frame id="s-5f" note="Skeleton: tiêu đề + pill, 3 vòng tròn, 3 dòng sản phẩm, 4 dòng thanh toán." bare>
            <PageEmbed page="order-detail" v="5f" />
          </Frame>
          <Frame id="s-5g" note="404 ORDER_NOT_FOUND (cả 403: đơn của người khác) → trạng thái rỗng + “Về Đơn của tôi”." bare>
            <PageEmbed page="order-detail" v="5g" />
          </Frame>
          <Frame id="s-5h" note="iframe 375 × 812: tiến trình dọc, mỗi dòng sản phẩm 2 tầng, thẻ Thanh toán dưới thẻ Sản phẩm.">
            <PageEmbed page="order-detail" v="5h" width={375} height={812} />
          </Frame>

          <Frame id="s-6" note="iframe cửa sổ 1280px, header admin. 5 thẻ thống kê là số của toàn hệ thống (5 lần GET /admin/orders?size=1, lấy totalElements); bấm thẻ để lọc theo trạng thái. Thử User ID 3f1c9a0b-2d4e-4f6a-8b1c-5d7e9f0a1b2c (Alice), một UUID lạ (rỗng do lọc) hoặc chuỗi sai (lỗi dưới ô). Bấm cả dòng hoặc Tab tới mã đơn." bare>
            <PageEmbed page="admin-orders" v="6" />
          </Frame>
          <Frame id="s-6a" note="Skeleton ở chỗ con số của 5 thẻ, 10 dòng skeleton 40px, phân trang skeleton; thanh lọc vẫn dùng được." bare>
            <PageEmbed page="admin-orders" v="6a" />
          </Frame>

          <Frame id="s-7" note="Khách (ROLE_CUSTOMER) mở /admin/orders: header của khách, icon Lock, “Về trang chủ” theo role (khách → /, admin → /admin/orders)." bare>
            <PageEmbed page="error" v="7" height={640} />
          </Frame>
          <Frame id="s-7a" note="Route không tồn tại (mọi đường dẫn lạ, cả khi chưa đăng nhập: khi đó chỉ có wordmark, không header)." bare>
            <PageEmbed page="error" v="7a" height={640} />
          </Frame>
        </main>
      </div>
    </div>
  )
}
