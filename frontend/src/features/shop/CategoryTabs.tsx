import type { ReactNode } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { categoryTabs, type CategoryFilter } from './categories'

/**
 * Hàng tab danh mục trên thẻ trắng (MASTER.md mục 6): đang chọn chữ đậm + gạch dưới 3px cam đậm,
 * dưới 768px cuộn ngang trong chính hàng tab. Nội dung (lưới) chỉ render ở tab đang chọn.
 */
export function CategoryTabs({
  value,
  onValueChange,
  children,
}: {
  value: CategoryFilter
  onValueChange: (value: CategoryFilter) => void
  children: ReactNode
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onValueChange(v as CategoryFilter)} className="min-w-0 gap-4">
      <div className="overflow-x-auto overflow-y-hidden rounded-lg border bg-card [scrollbar-width:thin]">
        <TabsList variant="line" aria-label="Danh mục sản phẩm" className="h-12! w-max gap-0 p-0 px-2">
          {categoryTabs.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className={cn(
                'h-12 flex-none rounded-none border-0 px-4 text-sm font-medium text-muted-foreground transition-colors duration-(--fg-duration-base)',
                'hover:text-foreground focus-visible:ring-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                'data-[state=active]:font-semibold data-[state=active]:text-foreground',
                'after:inset-x-3! after:bottom-0! after:h-[3px]! after:rounded-t-sm after:bg-primary-hover',
              )}
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {categoryTabs.map((t) => (
        <TabsContent key={t.value} value={t.value} tabIndex={-1} className="min-w-0">
          {children}
        </TabsContent>
      ))}
    </Tabs>
  )
}
