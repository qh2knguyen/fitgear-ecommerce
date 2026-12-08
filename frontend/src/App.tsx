import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Wordmark } from '@/components/Wordmark'
import LoginPage from '@/features/auth/LoginPage'
import RegisterPage from '@/features/auth/RegisterPage'
import OrderDetailPage from '@/features/orders/OrderDetailPage'
import OrdersPage from '@/features/orders/OrdersPage'
import ShopPage from '@/features/shop/ShopPage'

// Chỉ có ở chế độ dev: khi build, nhánh này bị loại bỏ cùng toàn bộ src/dev/.
const DesignPage = import.meta.env.DEV ? lazy(() => import('./dev/DesignPage')) : null
const ShopFrame = import.meta.env.DEV ? lazy(() => import('./dev/ShopFrame')) : null
const OrdersFrame = import.meta.env.DEV ? lazy(() => import('./dev/OrdersFrame')) : null
const OrderDetailFrame = import.meta.env.DEV ? lazy(() => import('./dev/OrderDetailFrame')) : null

/** Tạm thời cho tới khi có các màn hình thật (Prompt 3–7). */
function ComingSoon() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4">
      <div className="grid justify-items-center gap-3 text-center">
        <Wordmark tone="light" className="text-4xl" />
        <p className="text-muted-foreground">Giao diện đang được dựng.</p>
      </div>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<ShopPage />} />
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/orders/:id" element={<OrderDetailPage />} />
      {DesignPage && (
        <Route
          path="/dev/design"
          element={
            <Suspense fallback={null}>
              <DesignPage />
            </Suspense>
          }
        />
      )}
      {ShopFrame && (
        <Route
          path="/dev/frame/shop"
          element={
            <Suspense fallback={null}>
              <ShopFrame />
            </Suspense>
          }
        />
      )}
      {OrdersFrame && (
        <Route
          path="/dev/frame/orders"
          element={
            <Suspense fallback={null}>
              <OrdersFrame />
            </Suspense>
          }
        />
      )}
      {OrderDetailFrame && (
        <Route
          path="/dev/frame/order-detail"
          element={
            <Suspense fallback={null}>
              <OrderDetailFrame />
            </Suspense>
          }
        />
      )}
      <Route path="*" element={import.meta.env.DEV ? <Navigate to="/dev/design" replace /> : <ComingSoon />} />
    </Routes>
  )
}
