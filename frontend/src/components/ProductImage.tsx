import { Dumbbell, Footprints, Package, Shirt, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { Category } from '@/types/api'

const fallbackIcons: Record<Category, LucideIcon> = {
  APPAREL: Shirt,
  FOOTWEAR: Footprints,
  EQUIPMENT: Dumbbell,
  ACCESSORIES: Package,
}

/**
 * Ảnh sản phẩm vuông 1:1 (/img/products/*.png). Ảnh lỗi hoặc chưa có → ô nền trung tính
 * với icon theo danh mục, cùng kích thước nên bố cục không lệch.
 */
export function ProductImage({
  src,
  alt,
  category,
  className,
  iconClassName,
}: {
  src?: string | null
  alt: string
  /** Không biết danh mục (dòng đơn chỉ có productId) → icon gói hàng. */
  category?: Category
  className?: string
  /** Cỡ icon thay thế; ảnh nhỏ (40px) cần icon nhỏ hơn mặc định 40px. */
  iconClassName?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showFallback = !src || failedSrc === src
  const Icon = category ? fallbackIcons[category] : Package

  return (
    <div className={cn('relative aspect-square w-full overflow-hidden bg-muted', className)}>
      {showFallback ? (
        <div role="img" aria-label={`Chưa có ảnh: ${alt}`} className="absolute inset-0 grid place-items-center text-icon-muted">
          <Icon className={cn('size-10', iconClassName)} strokeWidth={1.5} aria-hidden="true" />
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          width={400}
          height={400}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="absolute inset-0 size-full object-contain"
        />
      )}
    </div>
  )
}
