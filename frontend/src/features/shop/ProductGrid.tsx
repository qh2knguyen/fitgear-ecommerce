import { Package } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Button } from '@/components/ui/button'
import type { Product } from '@/types/api'
import { ProductCard, ProductCardSkeleton } from './ProductCard'

/** Lưới: 1 cột < 768px, 2 cột 768–1023, 3 cột 1024–1279, 4 cột ≥ 1280 (pages/shop.md). */
const gridClass = 'grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

export function ProductGrid({
  products,
  loading = false,
  error,
  onRetry,
  retrying = false,
  onShowAll,
  onAdd,
  defaultSizes,
}: {
  products?: Product[]
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  retrying?: boolean
  /** Danh mục rỗng → nút "Xem tất cả". */
  onShowAll?: () => void
  onAdd: (product: Product, size: string | null, quantity: number) => void
  defaultSizes?: Record<string, string>
}) {
  if (loading) {
    return (
      <div className={gridClass} aria-busy="true" aria-label="Đang tải sản phẩm">
        {Array.from({ length: 8 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return <ErrorAlert title="Không tải được sản phẩm" message={error} onRetry={onRetry} retrying={retrying} />
  }

  if (!products || products.length === 0) {
    return (
      <div className="rounded-lg border bg-card">
        <EmptyState
          icon={Package}
          title="Chưa có sản phẩm trong danh mục này."
          action={
            onShowAll && (
              <Button type="button" variant="outline" size="sm" onClick={onShowAll}>
                Xem tất cả
              </Button>
            )
          }
        />
      </div>
    )
  }

  return (
    <ul className={gridClass} aria-label="Danh sách sản phẩm">
      {products.map((p) => (
        <li key={p.id} className="min-w-0">
          <ProductCard product={p} onAdd={onAdd} defaultSize={defaultSizes?.[p.id] ?? null} />
        </li>
      ))}
    </ul>
  )
}
