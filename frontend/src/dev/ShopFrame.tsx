/**
 * /dev/frame/shop?v=…: trang shop với dữ liệu giả, nhúng vào /dev/design bằng iframe để bố cục
 * (lưới 1–4 cột, cột giỏ / nút nổi + Sheet) chạy theo đúng bề rộng khung như một cửa sổ thật.
 * Báo chiều cao nội dung cho trang cha qua postMessage để khung tự giãn.
 */
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import { addLine, removeLine, setLineQuantity, type CartLine } from '@/features/shop/cart'
import type { CategoryFilter } from '@/features/shop/categories'
import { addedToast, shopMessages } from '@/features/shop/messages'
import { ShopView } from '@/features/shop/ShopView'
import type { PaymentMethod } from '@/types/api'
import { customer, products } from './fixtures'

type ShopVariant = '3' | '3a' | '3b' | '3c' | '3d' | '3e'

const byId = (n: number) => products.find((p) => p.id.endsWith(String(n).padStart(2, '0')))!

/** Giỏ 2 dòng như ví dụ trong api.md: giày size 42 × 1, tạ tay × 2. */
const twoLines: CartLine[] = addLine(addLine([], byId(5), '42', 1), byId(1), null, 2)

const busyError = { title: shopMessages.orderFailedTitle, message: shopMessages.busy }

const FRAME_MESSAGE = 'fg-frame-height'

export default function ShopFrame() {
  const [params] = useSearchParams()
  const v = (params.get('v') ?? '3') as ShopVariant

  const [category, setCategory] = useState<CategoryFilter>(v === '3a' ? 'FOOTWEAR' : 'ALL')
  const [lines, setLines] = useState<CartLine[]>(v === '3b' ? [] : twoLines)
  const [method, setMethod] = useState<PaymentMethod>('CREDIT_CARD')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<typeof busyError | null>(v === '3c' ? busyError : null)

  const shown = useMemo(() => (category === 'ALL' ? products : products.filter((p) => p.category === category)), [category])

  useEffect(() => {
    document.title = `Shop ${v} · FitGear`
    const post = () =>
      window.parent.postMessage({ type: FRAME_MESSAGE, v, height: document.documentElement.scrollHeight }, window.location.origin)
    const ro = new ResizeObserver(post)
    ro.observe(document.body)
    post()
    return () => ro.disconnect()
  }, [v])

  function submit() {
    setError(null)
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      if (v === '3c') return setError(busyError)
      setLines([])
      toast.success(shopMessages.orderCreated, { description: 'Giả lập: trang thật chuyển tới /orders/:id' })
    }, 1200)
  }

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={customer} onLogout={() => toast('Đăng xuất (giả lập).')} activePath="/" wide />
      <ShopView
        category={category}
        onCategoryChange={setCategory}
        products={shown}
        loading={v === '3d'}
        defaultSizes={v === '3a' ? { [byId(5).id]: '42' } : undefined}
        onAdd={(p, size, q) => {
          setLines((ls) => addLine(ls, p, size, q))
          addedToast(p, size, q)
        }}
        cart={{
          lines,
          paymentMethod: method,
          onPaymentMethodChange: setMethod,
          onQuantityChange: (key, q) => setLines((ls) => setLineQuantity(ls, key, q)),
          onRemove: (key) => setLines((ls) => removeLine(ls, key)),
          onSubmit: submit,
          submitting,
          error,
        }}
      />
    </div>
  )
}
