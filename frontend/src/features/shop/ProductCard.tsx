import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import { Money } from '@/components/Money'
import { ProductImage } from '@/components/ProductImage'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { categoryLabels } from '@/lib/labels'
import type { Product } from '@/types/api'
import { CARD_MAX_QUANTITY } from './cart'
import { QuantityStepper } from './QuantityStepper'
import { SizePicker } from './SizePicker'

/**
 * Thẻ sản phẩm (pages/shop.md): ảnh 1:1 → danh mục → tên → mô tả 1 dòng → giá → size → số lượng → "Thêm vào giỏ".
 * Size và số lượng là trạng thái riêng của thẻ; bấm Thêm thì số lượng về 1, size giữ nguyên.
 */
export function ProductCard({
  product,
  onAdd,
  defaultSize = null,
}: {
  product: Product
  onAdd: (product: Product, size: string | null, quantity: number) => void
  /** Chỉ để xem trước ở /dev/design (biến thể 3a). */
  defaultSize?: string | null
}) {
  const id = useId()
  const [size, setSize] = useState<string | null>(defaultSize)
  const [quantity, setQuantity] = useState(1)
  const hasSizes = product.sizes.length > 0
  const needSize = hasSizes && !size
  const nameId = `${id}-name`
  const sizeLabelId = `${id}-size`
  const hintId = `${id}-hint`

  return (
    <article aria-labelledby={nameId} className="flex h-full flex-col overflow-hidden rounded-lg border bg-card">
      <ProductImage src={product.imageUrl} alt={product.name} category={product.category} className="border-b" />

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="grid gap-1">
          <p className="text-xs leading-4 font-semibold tracking-wide text-muted-foreground uppercase">{categoryLabels[product.category]}</p>
          <h3 id={nameId} className="line-clamp-2 font-sans text-lg leading-7 font-semibold">
            {product.name}
          </h3>
          <p className="line-clamp-1 text-sm text-muted-foreground" title={product.description}>
            {product.description}
          </p>
          <p className="mt-1 font-display text-xl leading-7 font-bold text-price">
            <Money amount={product.price} />
          </p>
        </div>

        <div className="grid gap-2">
          <p id={sizeLabelId} className="text-sm font-medium">
            Size
          </p>
          {hasSizes ? (
            <SizePicker
              sizes={product.sizes}
              value={size}
              onChange={setSize}
              labelId={sizeLabelId}
              describedBy={needSize ? hintId : undefined}
            />
          ) : (
            // Giữ chỗ cao bằng một hàng chip để các thẻ thẳng hàng.
            <p className="flex h-10 items-center text-sm text-muted-foreground">Một cỡ</p>
          )}
        </div>

        <div className="mt-auto grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span className="text-sm font-medium" aria-hidden="true">
              Số lượng
            </span>
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              max={CARD_MAX_QUANTITY}
              label={`Số lượng ${product.name}`}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={needSize}
            aria-describedby={needSize ? hintId : undefined}
            onClick={() => {
              onAdd(product, size, quantity)
              setQuantity(1)
            }}
          >
            <Plus aria-hidden="true" />
            Thêm vào giỏ
          </Button>
          {needSize && (
            <p id={hintId} className="-mt-1 text-center text-sm text-muted-foreground">
              Chọn size để thêm vào giỏ.
            </p>
          )}
        </div>
      </div>
    </article>
  )
}

/** Khung skeleton đúng hình thẻ: ảnh vuông, 3 dòng chữ, hàng chip, bộ đếm, nút. */
export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border bg-card" aria-hidden="true">
      <Skeleton className="aspect-square w-full rounded-none bg-skeleton" />
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="grid gap-2">
          <Skeleton className="h-3 w-16 bg-skeleton" />
          <Skeleton className="h-5 w-4/5 bg-skeleton" />
          <Skeleton className="h-4 w-full bg-skeleton" />
          <Skeleton className="mt-1 h-6 w-24 bg-skeleton" />
        </div>
        <div className="grid gap-2">
          <Skeleton className="h-4 w-10 bg-skeleton" />
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="size-10 bg-skeleton" />
            ))}
          </div>
        </div>
        <div className="mt-auto grid gap-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-16 bg-skeleton" />
            <Skeleton className="h-10 w-28 bg-skeleton" />
          </div>
          <Skeleton className="h-10 w-full bg-skeleton" />
        </div>
      </div>
    </div>
  )
}
