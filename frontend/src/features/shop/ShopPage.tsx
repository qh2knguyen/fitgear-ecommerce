import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import { toApiError } from '@/lib/api'
import { shortId } from '@/lib/format'
import type { PaymentMethod } from '@/types/api'
import { clearSession, readSession } from '@/features/auth/session'
import { createOrder, fetchProducts } from './api'
import { toOrderRequest, useCart } from './cart'
import { parseCategory, type CategoryFilter } from './categories'
import { addedToast, orderErrorFor, shopMessages } from './messages'
import { ShopView } from './ShopView'

/**
 * / (CUSTOMER): lấy sản phẩm theo tab (đồng bộ `?category=` trên URL), giỏ ở localStorage, đặt hàng.
 * Chặn route theo role đầy đủ làm ở Prompt 8; tạm thời chưa đăng nhập thì về /login.
 */
export default function ShopPage() {
  const session = readSession()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const category = parseCategory(params.get('category'))
  const cart = useCart()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CREDIT_CARD')
  const [orderError, setOrderError] = useState<{ title: string; message: string } | null>(null)

  useEffect(() => {
    document.title = 'Sản phẩm · FitGear'
  }, [])

  const productsQuery = useQuery({
    queryKey: ['products', category],
    queryFn: () => fetchProducts(category === 'ALL' ? undefined : category),
    // Tab mới: skeleton trong lưới; tab đã xem: hiện ngay dữ liệu trong cache rồi làm mới ngầm.
    enabled: Boolean(session),
  })

  const order = useMutation({
    mutationFn: createOrder,
    onSuccess: (created) => {
      cart.clear()
      toast.success(shopMessages.orderCreated, { description: `Mã đơn ${shortId(created.id)}` })
      navigate(`/orders/${created.id}`)
    },
    onError: (err) => {
      const e = toApiError(err)
      if (e.status === 401) {
        clearSession()
        navigate('/login?reason=expired', { replace: true })
        return
      }
      setOrderError(orderErrorFor(e))
    },
  })

  if (!session) return <Navigate to="/login" replace />

  const setCategory = (c: CategoryFilter) => {
    setParams(c === 'ALL' ? {} : { category: c }, { replace: true })
  }

  const loadError = productsQuery.isError ? toApiError(productsQuery.error).message : null

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader
        user={session.user}
        wide
        onLogout={() => {
          clearSession()
          navigate('/login', { replace: true })
        }}
      />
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
