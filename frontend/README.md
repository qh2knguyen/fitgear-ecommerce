# FitGear frontend

React 18 + Vite + TypeScript, Tailwind CSS 4, shadcn/ui (style new-york, Radix), lucide-react, React Router, TanStack Query, Axios.
Thiết kế: [docs/design/design-system/fitgear/MASTER.md](../docs/design/design-system/fitgear/MASTER.md).

```powershell
npm install
npm run dev      # http://localhost:5173 → /dev/design (trang duyệt thiết kế, chỉ có ở chế độ dev)
npm run build    # tsc + vite build vào dist/
npm run preview  # chạy bản build ở http://localhost:4173 (cấu hình "frontend-dist" trong .claude/launch.json)
```

Docker: `Dockerfile` build bằng Node rồi phục vụ `dist/` bằng Nginx (`nginx.conf`: SPA fallback, cache `/assets`,
chuyển `/api/*` → `api-gateway:8080` và bỏ header `Origin` giống proxy của Vite). Chạy cùng cả hệ thống bằng
`docker compose up -d --build` ở thư mục gốc → http://localhost:3000.

## Quy ước

- Màu, font, bo góc, bóng lấy từ `src/styles/tokens.css` (bản sao của `docs/design/design-system/fitgear/tokens.css`),
  ánh xạ sang lớp Tailwind trong `src/index.css`. Bảng màu mặc định của Tailwind bị tắt: chỉ dùng lớp theo token
  (`bg-primary`, `text-status-paid-foreground`, …), không viết hex trong component.
- Font tự host qua `@fontsource/barlow` và `@fontsource/barlow-condensed` (có subset tiếng Việt), import trong `src/main.tsx`.
- `src/components/ui/` do `npx shadcn@latest add …` sinh ra rồi chỉnh theo MASTER.md. Lưu ý khi thêm component mới:
  - CLI hiện ghi import `from "cn"`; sửa thành `from "@/lib/utils"`.
  - Component shadcn mới viết cho React 19 (ref là prop thường). Với React 18, component nào được dùng làm con của
    `asChild` hoặc cần ref (form) phải bọc `React.forwardRef` như `button.tsx`, `input.tsx`. Overlay của Dialog/Sheet
    cũng vậy (Radix gắn ref để chờ hoạt ảnh đóng), xem `alert-dialog.tsx`, `sheet.tsx`.
- Focus ring: Tailwind 4 `outline-none`/`outline-hidden` đặt `--tw-outline-style: none`, nên `focus-visible:outline-2` đứng sau
  **vẫn không vẽ viền**. Luôn viết kèm `focus-visible:outline-solid`
  (`outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring`).
- Trang nạp lazy theo route (`App.tsx`); thư viện lớn tách chunk `react`, `data`, `forms` trong `vite.config.ts`.
- Mỗi trang đặt `<main id="main">`: link "Bỏ qua tới nội dung chính" trong `AppHeader` và `RouteFocus` (cuộn lên đầu +
  focus nội dung khi đổi trang) dùng id này.
- Gọi API qua `src/lib/api.ts` (axios, `baseURL` `/api`). Khi dev, Vite proxy `/api/*` → Gateway `http://localhost:8080`
  (bỏ tiền tố `/api`). Gateway chưa chạy thì trỏ thẳng service: `$env:API_PROXY_TARGET="http://localhost:8081"; npm run dev`.
- Form dùng `react-hook-form` + `zod` + `Field`/`FieldError` (`src/components/ui/field.tsx`); component form chỉ nhận props
  (`src/features/<tên>/…Form.tsx`), trang `…Page.tsx` gọi API và dịch lỗi server thành `formError` / `fieldErrors`.
- Dữ liệu giả cho `/dev/design`: `src/dev/fixtures.ts` (đúng kiểu `src/types/api.ts` theo `docs/api.md`).
- Ảnh sản phẩm: `public/img/products/*.png` (tên theo `V3__fitness_catalogue.sql`); thiếu ảnh thì `ProductImage` hiện ô thay thế.
