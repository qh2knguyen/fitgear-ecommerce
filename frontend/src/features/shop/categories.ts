import { categoryLabels, categoryOrder } from '@/lib/labels'
import type { Category } from '@/types/api'

export type CategoryFilter = Category | 'ALL'

export const categoryTabs: { value: CategoryFilter; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  ...categoryOrder.map((c) => ({ value: c, label: categoryLabels[c] })),
]

export function parseCategory(v: string | null): CategoryFilter {
  return categoryOrder.includes(v as Category) ? (v as Category) : 'ALL'
}
