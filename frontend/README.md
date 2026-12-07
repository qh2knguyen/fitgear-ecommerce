# FitGear frontend

React 18 + Vite + TypeScript, Tailwind CSS 4, shadcn/ui (style new-york, Radix), lucide-react, React Router, TanStack Query, Axios.
Thiết kế: [docs/design/design-system/fitgear/MASTER.md](../docs/design/design-system/fitgear/MASTER.md).

```powershell
npm install
npm run dev      # http://localhost:5173 → /dev/design (trang duyệt thiết kế, chỉ có ở chế độ dev)
npm run build    # tsc + vite build vào dist/
```

## Quy ước

- Màu, font, bo góc, bóng lấy từ `src/styles/tokens.css` (bản sao của `docs/design/design-system/fitgear/tokens.css`),
  ánh xạ sang lớp Tailwind trong `src/index.css`. Bảng màu mặc định của Tailwind bị tắt: chỉ dùng lớp theo token
  (`bg-primary`, `text-status-paid-foreground`, …), không viết hex trong component.
- Font tự host qua `@fontsource/barlow` và `@fontsource/barlow-condensed` (có subset tiếng Việt), import trong `src/main.tsx`.
- `src/components/ui/` do `npx shadcn@latest add …` sinh ra rồi chỉnh theo MASTER.md. Lưu ý khi thêm component mới:
  - CLI hiện ghi import `from "cn"`; sửa thành `from "@/lib/utils"`.
  - Component shadcn mới viết cho React 19 (ref là prop thường). Với React 18, component nào được dùng làm con của
    `asChild` hoặc cần ref (form) phải bọc `React.forwardRef` như `button.tsx`, `input.tsx`.
- Gọi API qua `src/lib/api.ts` (axios, `baseURL` `/api`). Khi dev, Vite proxy `/api/*` → Gateway `http://localhost:8080`
  (bỏ tiền tố `/api`). Gateway chưa chạy thì trỏ thẳng service: `$env:API_PROXY_TARGET="http://localhost:8081"; npm run dev`.
- Form dùng `react-hook-form` + `zod` + `Field`/`FieldError` (`src/components/ui/field.tsx`); component form chỉ nhận props
  (`src/features/<tên>/…Form.tsx`), trang `…Page.tsx` gọi API và dịch lỗi server thành `formError` / `fieldErrors`.
- Dữ liệu giả cho `/dev/design`: `src/dev/fixtures.ts` (đúng kiểu `src/types/api.ts` theo `docs/api.md`).
- Ảnh sản phẩm: `public/img/products/*.png` (tên theo `V3__fitness_catalogue.sql`); thiếu ảnh thì `ProductImage` hiện ô thay thế.
