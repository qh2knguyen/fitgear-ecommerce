import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Order } from '@/types/api'
import { createOrder, fetchProducts } from './api'
import type { CategoryFilter } from './categories'

export const productKeys = {
  list: (category: CategoryFilter) => ['products', category] as const,
}

/** `GET /products?category=`. Tab đã xem: hiện ngay dữ liệu trong cache rồi làm mới ngầm. */
export function useProducts(category: CategoryFilter, { staleTime }: { staleTime?: number } = {}) {
  return useQuery({
    queryKey: productKeys.list(category),
    queryFn: () => fetchProducts(category === 'ALL' ? undefined : category),
    staleTime,
  })
}

/** `POST /orders`; thành công thì danh sách đơn (của khách và admin) phải tải lại. */
export function useCreateOrder({ onSuccess, onError }: { onSuccess: (order: Order) => void; onError: (err: unknown) => void }) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['admin'] })
      onSuccess(order)
    },
    onError,
  })
}
