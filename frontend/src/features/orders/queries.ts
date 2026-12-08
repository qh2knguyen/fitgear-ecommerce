import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toApiError } from '@/lib/api'
import type { Order, OrderDetail, OrderSummary, Page } from '@/types/api'
import { cancelOrder, fetchMyOrders, fetchOrder } from './api'
import { mergeCancelled, shouldPoll } from './detail'
import type { StatusFilter } from './filters'

export const orderKeys = {
  mine: (status: StatusFilter, page: number) => ['orders', 'mine', status, page] as const,
  detail: (id: string) => ['order', id] as const,
}

/** Danh sách có đơn PENDING thì tự làm mới (pages/orders.md "Tự làm mới"). */
export const LIST_POLL_MS = 3000
/** Chi tiết đơn PENDING (hoặc Payment chưa phản hồi, đang chờ hoàn tiền) tự làm mới mỗi 2 giây. */
export const DETAIL_POLL_MS = 2000

export const hasPending = (data?: Page<OrderSummary>) => Boolean(data?.content.some((o) => o.status === 'PENDING'))

/** 403 (đơn người khác) / 404 hiện chung một màn hình "không tìm thấy", không thử lại. */
export const NOT_FOUND_STATUSES = new Set([403, 404])

/** `GET /orders?page=&size=&status=`; `page` bắt đầu từ 1 như trên URL. Giữ dữ liệu cũ khi làm mới, hết PENDING thì dừng. */
export function useMyOrders(status: StatusFilter, page: number) {
  return useQuery({
    queryKey: orderKeys.mine(status, page),
    queryFn: () => fetchMyOrders({ page: page - 1, status: status === 'ALL' ? undefined : status }),
    retry: 1,
    refetchInterval: (q) => (hasPending(q.state.data) ? LIST_POLL_MS : false),
  })
}

/**
 * `GET /orders/{id}`. Payment không phản hồi: thường backend vẫn trả 200 với `payment.available=false` (fallback Circuit Breaker);
 * nếu nhận 503 `PAYMENT_UNAVAILABLE` mà đã có dữ liệu đơn thì giữ đơn đó và đánh dấu `available: false`,
 * để trang hiện cùng biến thể 5d (Alert vàng trong thẻ Thanh toán) và tiếp tục tự làm mới.
 */
export function useOrder(id: string) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: async () => {
      try {
        return await fetchOrder(id)
      } catch (err) {
        const e = toApiError(err)
        const prev = queryClient.getQueryData<OrderDetail>(orderKeys.detail(id))
        if (e.status === 503 && e.code === 'PAYMENT_UNAVAILABLE' && prev) {
          return { ...prev, payment: { available: false, message: e.message } }
        }
        throw err
      }
    },
    enabled: Boolean(id),
    // 401 do interceptor xử lý; 403/404 không thử lại; lỗi khác thử lại một lần.
    retry: (count, err) => {
      const status = toApiError(err).status ?? 0
      return status !== 401 && !NOT_FOUND_STATUSES.has(status) && count < 1
    },
    // Đơn tới trạng thái cuối và có thông tin thanh toán thì dừng.
    refetchInterval: (q) => (shouldPoll(q.state.data) ? DETAIL_POLL_MS : false),
  })
}

/**
 * `POST /orders/{id}/cancel`. Response không có khối `payment`: gộp vào chi tiết đang hiện, rồi tải lại
 * (khoản hoàn tiền của Saga tới sau, trang tự làm mới để thấy).
 */
export function useCancelOrder(
  id: string,
  { onSuccess, onError }: { onSuccess: (order: Order) => void; onError: (err: unknown) => void },
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (reason?: string) => cancelOrder(id, reason),
    onSuccess: (res) => {
      queryClient.setQueryData<OrderDetail>(orderKeys.detail(id), (prev) => (prev ? mergeCancelled(prev, res) : prev))
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['admin'] })
      void queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) })
      onSuccess(res)
    },
    onError,
  })
}
