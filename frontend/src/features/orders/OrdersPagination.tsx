import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from '@/components/ui/pagination'
import { Skeleton } from '@/components/ui/skeleton'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { pageItems } from './filters'

const pageButton = cn(
  buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
  'min-w-8 px-2 tabular-nums max-md:size-10 max-md:min-w-10',
  'aria-[current=page]:bg-foreground aria-[current=page]:text-background aria-[current=page]:enabled:hover:bg-foreground',
)

/**
 * Trái: "Trang 1/3 · 23 đơn"; phải: Trước / số trang / Sau (pages/orders.md). `page` bắt đầu từ 1.
 * `totalPages ≤ 1` thì ẩn cụm nút, vẫn giữ dòng số đơn. Dưới 640px chỉ còn Trước · trang hiện tại · Sau
 * (dòng "Trang 1/13" bên trái đã cho biết tổng) để cụm nút không xuống hai dòng.
 */
export function OrdersPagination({
  page,
  totalPages,
  totalElements,
  onPageChange,
}: {
  page: number
  totalPages: number
  totalElements: number
  onPageChange: (page: number) => void
}) {
  const multi = totalPages > 1
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground tabular-nums">
        {multi && `Trang ${page}/${totalPages} · `}
        {totalElements} đơn
      </p>
      {multi && (
        <Pagination aria-label="Phân trang danh sách đơn" className="mx-0 w-auto justify-start sm:justify-end">
          <PaginationContent className="flex-wrap">
            <PaginationItem>
              <button
                type="button"
                className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'pl-2 max-md:h-10')}
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                aria-label="Trang trước"
              >
                <ChevronLeft aria-hidden="true" />
                Trước
              </button>
            </PaginationItem>
            {pageItems(page, totalPages).map((p, i) =>
              p === 'gap' ? (
                <PaginationItem key={`gap-${i}`} className="max-sm:hidden">
                  <PaginationEllipsis className="size-8 text-muted-foreground max-md:size-10" />
                </PaginationItem>
              ) : (
                <PaginationItem key={p} className={cn(p !== page && 'max-sm:hidden')}>
                  <button
                    type="button"
                    className={pageButton}
                    aria-current={p === page ? 'page' : undefined}
                    aria-label={`Trang ${p}`}
                    onClick={() => p !== page && onPageChange(p)}
                  >
                    {p}
                  </button>
                </PaginationItem>
              ),
            )}
            <PaginationItem>
              <button
                type="button"
                className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'pr-2 max-md:h-10')}
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                aria-label="Trang sau"
              >
                Sau
                <ChevronRight aria-hidden="true" />
              </button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}

export function OrdersPaginationSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3" aria-hidden="true">
      <Skeleton className="h-4 w-36 bg-skeleton" />
      <Skeleton className="h-8 w-56 bg-skeleton max-sm:hidden" />
    </div>
  )
}
