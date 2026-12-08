import { Money } from '@/components/Money'
import { ProductImage } from '@/components/ProductImage'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { Category, OrderItem } from '@/types/api'

/** Ảnh + danh mục tra theo productId (dòng đơn không có ảnh); thiếu thì ô thay thế. */
export type ProductLookup = Record<string, { imageUrl: string; category: Category }>

const headClass = 'h-10 bg-muted px-3 text-xs font-semibold tracking-[.04em] text-muted-foreground uppercase'
const cellClass = 'px-3 py-2'

function Thumb({ item, products }: { item: OrderItem; products?: ProductLookup }) {
  const p = products?.[item.productId]
  return (
    <ProductImage
      src={p?.imageUrl}
      alt=""
      category={p?.category}
      className="size-10 shrink-0 rounded-md border"
      iconClassName="size-5"
    />
  )
}

/**
 * Thẻ "Sản phẩm" (Prompt 6): bảng Sản phẩm (ảnh nhỏ + tên) · Size · Đơn giá · Số lượng · Thành tiền, dòng "Tổng cộng".
 * Dưới 640px mỗi dòng thành 2 tầng: ảnh + tên + size; "đơn giá × số lượng" bên trái, thành tiền bên phải.
 */
export function OrderItemsCard({
  items,
  total,
  products,
}: {
  items: OrderItem[]
  total: number
  products?: ProductLookup
}) {
  return (
    <section aria-labelledby="items-title" className="overflow-hidden rounded-lg border bg-card">
      <h2 id="items-title" className="px-4 pt-4 pb-3 font-display text-xl font-semibold md:px-6 md:pt-6">
        Sản phẩm
      </h2>

      <div className="hidden sm:block">
        <Table className="tabular-nums">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={cn(headClass, 'md:pl-6')}>Sản phẩm</TableHead>
              <TableHead className={headClass}>Size</TableHead>
              <TableHead className={cn(headClass, 'text-right')}>Đơn giá</TableHead>
              <TableHead className={cn(headClass, 'text-right')}>Số lượng</TableHead>
              <TableHead className={cn(headClass, 'text-right md:pr-6')}>Thành tiền</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={`${item.productId}:${item.size ?? ''}`} className="hover:bg-transparent">
                <TableCell className={cn(cellClass, 'md:pl-6')}>
                  <div className="flex min-w-44 items-center gap-3">
                    <Thumb item={item} products={products} />
                    <span className="font-medium whitespace-normal">{item.productName}</span>
                  </div>
                </TableCell>
                <TableCell className={cellClass}>
                  {item.size ?? (
                    <>
                      <span className="text-muted-foreground" aria-hidden="true">
                        —
                      </span>
                      <span className="sr-only">Không có size</span>
                    </>
                  )}
                </TableCell>
                <TableCell className={cn(cellClass, 'text-right')}>
                  <Money amount={item.unitPrice} />
                </TableCell>
                <TableCell className={cn(cellClass, 'text-right')}>{item.quantity}</TableCell>
                <TableCell className={cn(cellClass, 'text-right font-semibold md:pr-6')}>
                  <Money amount={item.subtotal} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="divide-y border-t sm:hidden">
        {items.map((item) => (
          <li key={`${item.productId}:${item.size ?? ''}`} className="grid gap-2 px-4 py-3">
            <div className="flex items-center gap-3">
              <Thumb item={item} products={products} />
              <div className="grid min-w-0">
                <span className="font-medium">{item.productName}</span>
                {item.size && <span className="text-sm text-muted-foreground">Size {item.size}</span>}
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-3 text-sm tabular-nums">
              <span className="text-muted-foreground">
                <Money amount={item.unitPrice} /> × {item.quantity}
              </span>
              <Money amount={item.subtotal} className="font-semibold" />
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-baseline justify-end gap-4 border-t px-4 py-4 md:px-6">
        <span className="text-sm font-medium text-muted-foreground">Tổng cộng</span>
        <Money amount={total} className="font-display text-2xl font-bold" />
      </div>
    </section>
  )
}
