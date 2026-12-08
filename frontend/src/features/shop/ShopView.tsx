import { ShoppingCart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Money } from '@/components/Money'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { formatMoney } from '@/lib/format'
import type { Product } from '@/types/api'
import { cartCount, cartTotal } from './cart'
import { CartPanel, type CartPanelProps } from './CartPanel'
import type { CategoryFilter } from './categories'
import { CategoryTabs } from './CategoryTabs'
import { ProductGrid } from './ProductGrid'

export interface ShopViewProps {
  category: CategoryFilter
  onCategoryChange: (c: CategoryFilter) => void
  products?: Product[]
  loading?: boolean
  loadError?: string | null
  onRetry?: () => void
  retrying?: boolean
  onAdd: (product: Product, size: string | null, quantity: number) => void
  cart: CartPanelProps
  /** Chỉ để xem trước ở /dev/design (biến thể 3a). */
  defaultSizes?: Record<string, string>
}

const LG = '(min-width: 1024px)'

/**
 * Trang shop (trình bày, nhận props): cột sản phẩm + giỏ hàng.
 * ≥ 1024px giỏ là cột phải sticky; < 1024px là nút nổi mở Sheet từ cạnh phải (pages/shop.md).
 */
export function ShopView({
  category,
  onCategoryChange,
  products,
  loading = false,
  loadError,
  onRetry,
  retrying,
  onAdd,
  cart,
  defaultSizes,
}: ShopViewProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const count = cartCount(cart.lines)
  const total = cartTotal(cart.lines)

  // Phóng to cửa sổ qua 1024px khi Sheet đang mở: đóng Sheet, giỏ đã có ở cột phải.
  useEffect(() => {
    const mq = window.matchMedia(LG)
    const onChange = () => mq.matches && setSheetOpen(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return (
    <main id="main" className="mx-auto w-full max-w-360 px-4 py-6 md:px-6 md:py-8 max-lg:pb-28">
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,28%)]">
        <section aria-labelledby="shop-title" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
          <div className="flex items-baseline gap-3">
            <h1 id="shop-title" className="text-2xl font-bold md:text-3xl">
              Sản phẩm
            </h1>
            {!loading && !loadError && products && (
              <span className="text-sm text-muted-foreground tabular-nums">{products.length} sản phẩm</span>
            )}
          </div>

          <CategoryTabs value={category} onValueChange={onCategoryChange}>
            <ProductGrid
              products={products}
              loading={loading}
              error={loadError}
              onRetry={onRetry}
              retrying={retrying}
              onShowAll={category === 'ALL' ? undefined : () => onCategoryChange('ALL')}
              onAdd={onAdd}
              defaultSizes={defaultSizes}
            />
          </CategoryTabs>
        </section>

        <aside
          aria-label="Giỏ hàng"
          className="sticky top-[calc(var(--fg-header-h)+24px)] hidden max-h-[calc(100dvh-112px)] min-h-0 flex-col overflow-hidden rounded-lg border lg:flex"
        >
          <CartPanel {...cart} className="min-h-0 flex-1" />
        </aside>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            aria-label={`Mở giỏ hàng, ${count} món, ${formatMoney(total)}`}
            className="fixed right-4 bottom-4 z-30 flex h-14 items-center gap-3 rounded-lg bg-header px-4 text-header-foreground shadow-md transition-colors duration-(--fg-duration-fast) ease-out hover:bg-header-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] lg:hidden"
          >
            <ShoppingCart className="size-5" aria-hidden="true" />
            <span className="text-sm font-semibold tabular-nums">Giỏ hàng · {count}</span>
            <span aria-hidden="true" className="h-6 w-px bg-header-muted/40" />
            <Money amount={total} className="font-display text-lg font-bold" />
          </button>
        </SheetTrigger>
        <SheetContent
          side="right"
          showCloseButton={false}
          aria-describedby={undefined}
          className="w-full gap-0 bg-card p-0 data-[state=closed]:duration-(--fg-duration-base) data-[state=open]:duration-(--fg-duration-slow) sm:max-w-100"
        >
          <CartPanel {...cart} inSheet className="h-full" />
        </SheetContent>
      </Sheet>
    </main>
  )
}
