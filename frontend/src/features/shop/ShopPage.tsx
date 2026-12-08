import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import { useAuth, useSession } from '@/features/auth/useAuth'
import { toApiError } from '@/lib/api'
import { shortId } from '@/lib/format'
import type { PaymentMethod } from '@/types/api'
import { toOrderRequest, useCart } from './cart'
import { parseCategory, type CategoryFilter } from './categories'
import { addedToast, orderErrorFor, shopMessages } from './messages'
import { useCreateOrder, useProducts } from './queries'
import { ShopView } from './ShopView'

/**
 * / (CUSTOMER, route bọc RequireAuth + RequireRole): lấy sản phẩm theo tab (đồng bộ `?category=` trên URL),
 * giỏ ở localStorage, đặt hàng. 401 do interceptor của `api` xử lý (về /login?expired=1).
 */
export default function ShopPage() {
  const { user } = useSession()
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const category = parseCategory(params.get('category'))
  const cart = useCart()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CREDIT_CARD')
  const [orderError, setOrderError] = useState<{ title: string; message: string } | null>(null)

  useEffect(() => {
    document.title = 'Sản phẩm · FitGear'
  }, [])

  // Tab mới: skeleton trong lưới; tab đã xem: hiện ngay dữ liệu trong cache rồi làm mới ngầm.
  const productsQuery = useProducts(category)

  const order = useCreateOrder({
    onSuccess: (created) => {
      cart.clear()
      toast.success(shopMessages.orderCreated, { description: `Mã đơn ${shortId(created.id)}` })
      navigate(`/orders/${created.id}`)
    },
    onError: (err) => {
      const e = toApiError(err)
      if (e.status === 401) return // interceptor đã đăng xuất
      setOrderError(orderErrorFor(e))
    },
  })

  const setCategory = (c: CategoryFilter) => {
    setParams(c === 'ALL' ? {} : { category: c }, { replace: true })
  }

  const loadError = productsQuery.isError ? toApiError(productsQuery.error).message : null

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={user} wide onLogout={() => signOut()} />
      <ShopView
        category={category}
        onCategoryChange={setCategory}
        products={productsQuery.data}
        loading={productsQuery.isPending}
        loadError={loadError}
        onRetry={() => productsQuery.refetch()}
        retrying={productsQuery.isFetching}
        onAdd={(product, size, quantity) => {
          cart.add(product, size, quantity)
          addedToast(product, size, quantity)
        }}
        cart={{
          lines: cart.lines,
          paymentMethod,
          onPaymentMethodChange: setPaymentMethod,
          onQuantityChange: cart.setQuantity,
          onRemove: cart.remove,
          submitting: order.isPending,
          error: orderError,
          onSubmit: () => {
            setOrderError(null)
            order.mutate(toOrderRequest(cart.lines, paymentMethod))
          },
        }}
      />
    </div>
  )
}
