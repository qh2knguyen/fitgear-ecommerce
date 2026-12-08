import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import AdminOrdersPage from '@/features/admin/AdminOrdersPage'
import { RequireAuth, RequireRole } from '@/features/auth/guards'
import LoginPage from '@/features/auth/LoginPage'
import RegisterPage from '@/features/auth/RegisterPage'
import { NotFoundPage } from '@/features/errors/pages'
import OrderDetailPage from '@/features/orders/OrderDetailPage'
import OrdersPage from '@/features/orders/OrdersPage'
import ShopPage from '@/features/shop/ShopPage'

// Chỉ có ở chế độ dev: khi build, nhánh này bị loại bỏ cùng toàn bộ src/dev/.
const DesignPage = import.meta.env.DEV ? lazy(() => import('./dev/DesignPage')) : null
const ShopFrame = import.meta.env.DEV ? lazy(() => import('./dev/ShopFrame')) : null
const OrdersFrame = import.meta.env.DEV ? lazy(() => import('./dev/OrdersFrame')) : null
const OrderDetailFrame = import.meta.env.DEV ? lazy(() => import('./dev/OrderDetailFrame')) : null
const AdminOrdersFrame = import.meta.env.DEV ? lazy(() => import('./dev/AdminOrdersFrame')) : null
const ErrorFrame = import.meta.env.DEV ? lazy(() => import('./dev/ErrorFrame')) : null

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<RequireAuth />}>
        {/* Mua hàng và "Đơn của tôi": API chỉ cho CUSTOMER (docs/api.md), ADMIN mở thì thấy 403. */}
        <Route element={<RequireRole role="ROLE_CUSTOMER" />}>
          <Route path="/" element={<ShopPage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Route>
        {/* Chủ đơn hoặc ADMIN (mở từ bảng quản lý); đơn của người khác → backend 403, trang hiện "không tìm thấy". */}
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        <Route element={<RequireRole role="ROLE_ADMIN" />}>
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
        </Route>
      </Route>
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
      {AdminOrdersFrame && (
        <Route
          path="/dev/frame/admin-orders"
          element={
            <Suspense fallback={null}>
              <AdminOrdersFrame />
            </Suspense>
          }
        />
      )}
      {ErrorFrame && (
        <Route
          path="/dev/frame/error"
          element={
            <Suspense fallback={null}>
              <ErrorFrame />
            </Suspense>
          }
        />
      )}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
