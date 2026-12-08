import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Wordmark } from '@/components/Wordmark'
import LoginPage from '@/features/auth/LoginPage'
import RegisterPage from '@/features/auth/RegisterPage'
import ShopPage from '@/features/shop/ShopPage'

// Chỉ có ở chế độ dev: khi build, nhánh này bị loại bỏ cùng toàn bộ src/dev/.
const DesignPage = import.meta.env.DEV ? lazy(() => import('./dev/DesignPage')) : null
const ShopFrame = import.meta.env.DEV ? lazy(() => import('./dev/ShopFrame')) : null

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
      {/* Đơn của tôi / chi tiết đơn: Prompt 5–6. Tạm thời để đặt hàng xong có chỗ đến. */}
      <Route path="/orders/*" element={<ComingSoon />} />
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
      <Route path="*" element={import.meta.env.DEV ? <Navigate to="/dev/design" replace /> : <ComingSoon />} />
    </Routes>
  )
}
