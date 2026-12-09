import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Thư viện lớn mà trang đầu (/login) cần ngay tách thành chunk riêng: không chunk nào > 500 kB,
        // và khi sửa code của app thì trình duyệt vẫn giữ cache các chunk thư viện (tên file không đổi).
        // Trang nào chỉ một route dùng (Select, Table…) vẫn nằm trong chunk của route đó (App.tsx lazy).
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'data', test: /node_modules[\\/](react-router|@tanstack|axios)[\\/]/, priority: 20 },
            { name: 'forms', test: /node_modules[\\/](zod|react-hook-form|@hookform)[\\/]/, priority: 20 },
          ],
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    // Frontend gọi `/api/...`; proxy bỏ tiền tố rồi chuyển tới Gateway (docs/api.md), tránh CORS khi dev.
    // Gateway chưa có thì trỏ thẳng service: `$env:API_PROXY_TARGET="http://localhost:8081"; npm run dev`.
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET ?? 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, ''),
        // Qua proxy, trình duyệt coi request là cùng origin nên CORS không áp dụng. Bỏ header Origin để Gateway
        // không chặn theo CORS_ALLOWED_ORIGINS (chỉ có :5173): nếu không, `npm run preview` (:4173) bị 403 khi đăng nhập.
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
        },
      },
    },
  },
})
