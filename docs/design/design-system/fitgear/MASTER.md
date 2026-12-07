# FitGear: Design System Master

> **Cách dùng:** khi dựng một trang, đọc file này trước, rồi xem `pages/<tên-trang>.md`.
> File trang (nếu có) **ghi đè** file này; không có thì theo đúng file này.
> Token thật nằm ở [`tokens.css`](tokens.css); xem trực quan ở [`preview.html`](preview.html).

| | |
| --- | --- |
| **Dự án** | FitGear: shop online đồ gym, fitness, sport (quần áo, giày, dụng cụ tập, phụ kiện) |
| **Người dùng** | Khách mua hàng (xem sản phẩm, đặt đơn, theo dõi đơn), admin (xem mọi đơn) |
| **Nền tảng** | Web, desktop là chính, dùng được từ 375px |
| **Stack** | React 18 + Vite + TypeScript, Tailwind CSS 4, shadcn/ui, lucide-react |
| **Nguồn** | `ui-ux-pro-max` 2.15.0, `--design-system` lúc 2026-12-07, sửa tay theo ràng buộc ở mục 1 |
| **Design dials** | Variance 4/10 (cân đối, hiện đại) · Motion 3/10 (tinh tế) · Density 6/10 (tiêu chuẩn, bảng gọn) |

---

## 1. Kết quả của skill và các điều chỉnh

Đã thử 3 truy vấn `--design-system` (đều có `--density 6 --motion 3 --variance 4`):

| Truy vấn | Màu chính | Font | Nhận xét |
| --- | --- | --- | --- |
| `sportswear gym fitness e-commerce store energetic` | cam `#F97316`, nền tối `#1F2937`, CTA xanh lá | Barlow Condensed + Barlow | **Chọn.** Đúng cam năng lượng và cặp font thể thao |
| `athletic apparel sports equipment online shop bold` | đỏ `#DC2626`, nền hồng nhạt | Barlow Condensed + Barlow | Đỏ trùng màu lỗi/FAILED, dễ gây hiểu nhầm |
| `fitness gear e-commerce catalog orders clean` | xanh ngọc `#059669`, nhấn cam | Rubik + Nunito Sans | Xanh lá trùng màu PAID; font không có chất thể thao |

Cả 3 đều ra style "Vibrant & Block-based" và pattern landing page (hero, feature grid, social proof).
FitGear là shop + quản lý đơn, không phải landing page, nên giữ **màu cam và cặp font**, bỏ phần còn lại:

| Kết quả của skill | Điều chỉnh | Lý do |
| --- | --- | --- |
| Nền tối `#1F2937`, thẻ `#313742` | Trang xám rất nhạt `#F4F4F5`, thẻ trắng viền 1px `#E4E4E7` | Bảng đơn, giá và form đọc lâu; nền sáng dễ đọc hơn và gần với shop thật. Chất thể thao dồn vào header |
| Không có header riêng | Header gần đen `#18181B`, chữ `#FAFAFA` | Một dải tối duy nhất ở trên cùng tạo tương phản mạnh, kiểu đồ thể thao, mà không làm tối cả trang |
| Primary cam `#F97316` + chữ trắng (ngầm hiểu) | Nút cam `#F97316` + **chữ tối `#18181B`** | Chữ trắng trên cam chỉ **2.80:1** (trượt AA). Chữ tối đạt **6.32:1** và giữ được sắc cam tươi. Xem mục 2.2 |
| Accent/CTA xanh lá `#22C55E` | Bỏ. Chỉ **một** màu nhấn là cam | Xanh lá đã dành cho trạng thái PAID/Thành công; hai màu nhấn làm loãng thứ bậc |
| Secondary cam nhạt `#FB923C` | Secondary trung tính (`#F4F4F5` / viền) | Màu nhấn dùng tiết kiệm: nút chính, tab đang chọn, giá |
| Bo góc 8–16px, `shadow-md` cho thẻ và nút, hover nhấc lên `translateY` | Bo 6px (control) / 8px (thẻ); thẻ không bóng, chỉ viền 1px; bóng nhẹ chỉ cho popover/dialog; hover đổi màu, không dịch chuyển | Quy tắc chung của dự án; tránh "mùi AI" |
| Modal `backdrop-filter: blur(4px)` | Scrim `rgba(24,24,27,.5)`, không blur | Không glassmorphism |
| Font qua Google Fonts `@import` | `@fontsource/barlow-condensed` + `@fontsource/barlow`, tự host | Không gọi Google Fonts lúc chạy. Cả hai có subset `vietnamese` (đã kiểm tra @fontsource 5.3.1) |
| Motion: GSAP Scroll Reveal | Bỏ GSAP. Chỉ CSS transition 120–240ms cho hover/focus/mở popover, spinner cho PENDING | App quản lý đơn không cần hiệu ứng cuộn; thêm thư viện là thừa |
| Pattern "Feature-Rich Showcase" (hero, feature grid, social proof) | Bỏ. Bố cục theo [wireframes.md](../../../wireframes.md) | Không hero banner, không câu marketing bịa |
| Anti-pattern của skill: "Static design", "No gamification" | Thay bằng mục 9 (Quy tắc chung của dự án) | Hai mục đó không hợp với shop có phạm vi dữ liệu cố định |

Font đã đối chiếu với `--domain typography "condensed sports athletic bold"`: kết quả 1 là chính cặp
**Barlow Condensed + Barlow** ("Sports/Fitness"). Hai phương án khác (Bebas Neue + Source Sans 3, Russo One + Chakra Petch)
bị loại: Bebas Neue chỉ có chữ hoa và không có dấu tiếng Việt; Russo One thiên về gaming.

---

## 2. Màu

### 2.1 Bảng màu

Thang trung tính là zinc của Tailwind (hơi lạnh), để cam nổi bật. Tỉ lệ tương phản tính theo công thức WCAG 2.x
(độ chói tương đối; `preview.html` tính lại các tỉ lệ này bằng JavaScript từ chính biến trong `tokens.css`). Chữ thường cần ≥ 4.5:1; thành phần không phải chữ (viền input, focus ring, gạch chân tab) cần ≥ 3:1.

| Token | Hex | Dùng cho | Tương phản |
| --- | --- | --- | --- |
| `--fg-page` | `#F4F4F5` | Nền trang | |
| `--fg-surface` | `#FFFFFF` | Thẻ, bảng, form, popover | |
| `--fg-header` | `#18181B` | Header trên cùng | `#FAFAFA` trên nó **16.97:1** |
| `--fg-header-muted` | `#A1A1AA` | Chữ phụ trong header (tên user) | trên `#18181B` **6.91:1** |
| `--fg-text` | `#18181B` | Chữ chính | trên trắng **17.72:1**, trên trang **16.12:1** |
| `--fg-text-muted` | `#52525B` | Chữ phụ, mô tả, ngày giờ | trên trắng **7.73:1**, trên trang **7.03:1** |
| `--fg-border` | `#E4E4E7` | Viền thẻ, đường kẻ bảng (trang trí) | 1.27:1, chỉ trang trí, không mang thông tin |
| `--fg-border-strong` | `#D4D4D8` | Viền nút outline, chip size chưa chọn (luôn có chữ đi kèm) | 1.48:1 |
| `--fg-input` | `#71717A` | Viền input/select/checkbox | trên trắng **4.83:1** (≥ 3:1) |
| **`--fg-orange`** | **`#F97316`** | Nền nút chính, gạch chân nav active trong header | chữ `#18181B` trên nó **6.32:1** · chữ trắng **2.80:1 ✗** |
| `--fg-orange-hover` | `#EA580C` | Nút chính khi hover/nhấn; gạch chân tab danh mục đang chọn | chữ `#18181B` trên nó **4.98:1** · trên trắng (không phải chữ) **3.56:1** |
| `--fg-orange-text` | `#C2410C` | Giá tiền, link, focus ring trên nền sáng | trên trắng **5.18:1**, trên trang **4.71:1** |
| `--fg-orange-subtle` | `#FFF7ED` | Nền nhạt khi cần nhấn nhẹ (hiếm) | chữ `#9A3412` trên nó **6.88:1** |
| `--fg-danger` | `#DC2626` | Nền nút Hủy đơn / xoá | chữ trắng **4.83:1** |
| `--fg-danger-text` | `#B91C1C` | Chữ lỗi dưới input, viền input lỗi | trên trắng **6.47:1** |

### 2.2 Quyết định về nút cam

| Phương án | Tương phản | Kết luận |
| --- | --- | --- |
| Chữ trắng trên `#F97316` | 2.80:1 | ✗ trượt |
| Chữ trắng trên `#EA580C` | 3.56:1 | ✗ trượt (chỉ đạt cho chữ ≥ 24px hoặc ≥ 18.66px đậm) |
| Chữ trắng trên `#C2410C` | 5.18:1 | ✓ nhưng cam ngả nâu gạch, mất chất "năng lượng" |
| **Chữ `#18181B` trên `#F97316`** | **6.32:1** | **✓ Chọn.** Giữ cam tươi; chữ đen trên cam là mảng màu kiểu đồ thể thao, hợp với header đen |
| Chữ `#18181B` trên `#EA580C` (hover) | 4.98:1 | ✓ Hover đậm hơn một bậc, vẫn đạt AA |

Hệ quả: cam `#F97316` **không** dùng làm màu chữ trên nền sáng (2.80:1). Chữ màu cam (giá, link) luôn là `#C2410C`.
Focus ring trên nền sáng là `#C2410C` (4.71–5.18:1); trong header tối là `#F97316` (6.32:1).

### 2.3 Trạng thái đơn hàng và thanh toán

Tag dạng pill: nền nhạt + chữ đậm màu + viền nhạt + **icon lucide** + **chữ tiếng Việt**, để không chỉ dựa vào màu.
Tương phản tính cho chữ trên nền pill.

**Trạng thái đơn** (`order.status`):

| Giá trị | Nhãn | Icon lucide | Nền | Chữ / icon | Viền | Tương phản |
| --- | --- | --- | --- | --- | --- | --- |
| `PENDING` | Đang xử lý | `LoaderCircle` (xoay 1s; tắt xoay khi `prefers-reduced-motion`) | `#EFF6FF` | `#1D4ED8` | `#BFDBFE` | **6.16:1** |
| `PAID` | Đã thanh toán | `CircleCheck` | `#F0FDF4` | `#166534` | `#BBF7D0` | **6.81:1** |
| `FAILED` | Thất bại | `CircleX` | `#FEF2F2` | `#B91C1C` | `#FECACA` | **5.91:1** |
| `CANCELLED` | Đã hủy | `Ban` | `#F4F4F5` | `#52525B` | `#D4D4D8` | **7.03:1** |

**Trạng thái thanh toán** (`payment.status`):

| Giá trị | Nhãn | Icon lucide | Màu (nền / chữ / viền) | Tương phản |
| --- | --- | --- | --- | --- |
| `SUCCESS` | Thành công | `CircleCheck` | như PAID | 6.81:1 |
| `FAILED` | Thất bại | `CircleX` | như FAILED | 5.91:1 |
| `REFUNDED` | Đã hoàn tiền | `Undo2` | `#F0FDFA` / `#0F766E` / `#99F6E4` | **5.25:1** |
| `CANCELLED` | Đã hủy | `Ban` | như CANCELLED | 7.03:1 |
| (chưa có `status`, `available: true`) | Đang xử lý | `LoaderCircle` | như PENDING | 6.16:1 |

Ghi chú: xanh lá dùng `#166534` (green-800) thay vì `#15803D` (green-700) vì green-700 chỉ đạt 4.79:1, sát ngưỡng.

### 2.4 Alert

| Loại | Icon lucide | Nền | Viền | Chữ | Tương phản | Dùng khi |
| --- | --- | --- | --- | --- | --- | --- |
| info | `Info` | `#EFF6FF` | `#BFDBFE` | `#1E40AF` | **8.01:1** | Đơn đang chờ thanh toán, hướng dẫn |
| warning | `TriangleAlert` | `#FFFBEB` | `#FDE68A` | `#92400E` | **6.84:1** | Payment không phản hồi (`payment.available = false`), 503, phiên đăng nhập hết hạn |
| error | `CircleAlert` | `#FEF2F2` | `#FECACA` | `#991B1B` | **7.60:1** | Lỗi API, đăng nhập sai, thanh toán thất bại |

---

## 3. Chữ

- **Tiêu đề, wordmark, giá, số thống kê:** `Barlow Condensed` 600/700 (`--fg-font-display`).
- **Thân chữ, bảng, form, nút:** `Barlow` 400/500/600 (`--fg-font-body`).
- **Mã đơn, UUID:** font monospace hệ thống (`ui-monospace, "Cascadia Mono", Consolas, monospace`), hiện 8 ký tự đầu. Không cần tải font vì chỉ có chữ số hex.
- Cài trong frontend: `npm i @fontsource/barlow @fontsource/barlow-condensed`, import đúng trọng lượng cần dùng
  (`@fontsource/barlow/400.css`, `500.css`, `600.css`; `@fontsource/barlow-condensed/600.css`, `700.css`). Mỗi file đã gồm subset `vietnamese` và `latin`, `font-display: swap`.
- Tiêu đề viết **chữ thường kiểu câu** ("Đơn của tôi"); chỉ wordmark và nhãn nhỏ (eyebrow) viết HOA. Chữ hoa tiếng Việt có dấu chồng trên font condensed bị chật, khó đọc.
- `line-height` tiêu đề tối thiểu 1.2 (không 1.0–1.1) để dấu tiếng Việt chồng hai tầng (ví dụ "Ổ", "Ậ") không chạm dòng trên.
- Số tiền, số lượng, ngày giờ trong bảng: `font-variant-numeric: tabular-nums`, căn phải.

| Token | Cỡ / line-height | Font, trọng lượng | Dùng cho |
| --- | --- | --- | --- |
| `--fg-text-xs` | 12 / 16px | Barlow 500 | Nhãn pill, chú thích (tối thiểu, không dùng cho đoạn văn) |
| `--fg-text-sm` | 14 / 20px | Barlow 400–600 | Ô bảng, nút, label, helper text |
| `--fg-text-base` | 16 / 24px | Barlow 400 | Thân chữ, input (16px để iOS không tự zoom) |
| `--fg-text-lg` | 18 / 28px | Barlow 600 | Tên sản phẩm trong thẻ |
| `--fg-text-xl` | 20 / 28px | Barlow Condensed 600 | Tiêu đề thẻ, giá trong thẻ sản phẩm |
| `--fg-text-2xl` | 24 / 30px | Barlow Condensed 700 | H2, tổng tiền |
| `--fg-text-3xl` | 30 / 36px | Barlow Condensed 700 | H1 trang (24px dưới 768px) |
| `--fg-text-4xl` | 36 / 44px | Barlow Condensed 700 | Wordmark lớn trên trang đăng nhập |

---

## 4. Khoảng cách, kích thước, bo góc, bóng

**Lưới 8px.** 4px và 12px là nửa bậc, chỉ dùng bên trong thành phần dày (ô bảng, pill, chip).

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `--fg-space-1` | 4px | Khoảng icon–chữ trong pill, nửa bậc |
| `--fg-space-2` | 8px | Khoảng icon–chữ trong nút, giữa các chip |
| `--fg-space-3` | 12px | Padding ngang ô bảng, padding pill |
| `--fg-space-4` | 16px | Padding thẻ trên mobile, khoảng giữa field |
| `--fg-space-6` | 24px | Padding thẻ trên desktop, khoảng giữa nhóm |
| `--fg-space-8` | 32px | Khoảng giữa các khối trong trang |
| `--fg-space-12` | 48px | Khoảng trên/dưới nội dung trang |
| `--fg-space-16` | 64px | Hiếm (trang đăng nhập) |

| Kích thước | Giá trị |
| --- | --- |
| Chiều cao control (nút, input, select) | 40px desktop · 44px dưới 768px (vùng chạm) |
| Nút nhỏ (trong bảng, `[Xem]`) | 32px, vùng bấm ≥ 24×24 (WCAG 2.2 AA) |
| Chip size | 40×40px tối thiểu |
| Dòng bảng | 44px (padding dọc 12px) |
| Header | 64px |
| Icon | 16px trong nút/pill, 20px trong header/alert; nét 2px (mặc định lucide) |
| Container | `max-width: 1280px`, gutter 16px (mobile) / 24px (≥ 768px) |
| Breakpoint | 375 · 768 · 1024 · 1280 |

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `--fg-radius-sm` | 6px | Nút, input, chip size, tab, alert |
| `--fg-radius-md` | 8px | Thẻ, bảng, dialog, popover |
| `--fg-radius-pill` | 9999px | **Chỉ** tag trạng thái |
| `--fg-shadow-popover` | `0 4px 12px rgb(24 24 27 / .10)` | Select, dropdown, Popconfirm |
| `--fg-shadow-dialog` | `0 16px 40px rgb(24 24 27 / .18)` | Dialog, Sheet giỏ hàng |

Thẻ, bảng, nút: **không bóng**, chỉ viền 1px.

---

## 5. Chuyển động

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `--fg-duration-fast` | 120ms | Hover/nhấn nút, đổi màu, thoát popover |
| `--fg-duration-base` | 180ms | Mở popover/select, đổi tab |
| `--fg-duration-slow` | 240ms | Mở Dialog/Sheet |
| `--fg-ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | Đi vào |
| `--fg-ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Đi ra (ngắn hơn đi vào) |
| `--fg-spin` | 1s linear vô hạn | Icon PENDING, nút đang tải |

- Chỉ animate `color`, `background-color`, `border-color`, `opacity`, `transform`. Không animate kích thước.
- Không nhấc thẻ khi hover, không hiệu ứng cuộn, không stagger.
- `prefers-reduced-motion: reduce` → mọi thời lượng về ~0, spinner ngừng xoay (icon vẫn hiện, nhãn "Đang xử lý" vẫn đủ nghĩa).

---

## 6. Thành phần

**Header** (nền `#18181B`, cao 64px): icon `Dumbbell` cam + wordmark "FIT**GEAR**" (Barlow Condensed 700, chữ "GEAR" màu `#F97316`), menu theo role,
tên user `#A1A1AA`, nút "Đăng xuất" dạng ghost (chữ `#FAFAFA`, hover nền `#27272A`). Mục đang ở: chữ `#FAFAFA` 600 + gạch chân 2px `#F97316`; mục khác `#A1A1AA`.

**Nút**

| Biến thể | Nền | Chữ | Viền | Hover | Dùng cho |
| --- | --- | --- | --- | --- | --- |
| primary | `#F97316` | `#18181B` 600 | không | nền `#EA580C` | Đặt hàng, Đăng nhập, Thêm vào giỏ (một nút chính mỗi vùng) |
| outline | `#FFFFFF` | `#18181B` 500 | `#D4D4D8` | nền `#F4F4F5` | Lọc, Quay lại, Xem |
| ghost | trong suốt | `#18181B` | không | nền `#F4F4F5` | Nút icon trong giỏ (+, −, xoá; bắt buộc `aria-label`) |
| destructive | `#DC2626` | `#FFFFFF` 600 | không | nền `#B91C1C` | Hủy đơn (luôn qua hộp xác nhận) |

Trạng thái chung: focus `outline: 2px solid #C2410C; outline-offset: 2px` (chỉ `:focus-visible`);
disabled `opacity: .5; cursor: not-allowed` + thuộc tính `disabled`; loading: icon `LoaderCircle` xoay thay icon trái, chữ đổi
("Đang đặt hàng…"), nút khoá, giữ nguyên chiều rộng. Nhấn: `transform: scale(.98)`.

**Input:** label thật phía trên (14px, 500), input 40px, viền `#71717A`, bo 6px, chữ 16px. Focus: viền `#C2410C` + ring 2px `#C2410C`.
Lỗi: viền `#B91C1C`, dòng lỗi dưới field có icon `CircleAlert` 16px, chữ `#B91C1C` 14px, nối bằng `aria-describedby`, `aria-invalid="true"`.
Validate khi blur; submit lỗi nhiều field thì focus field lỗi đầu tiên.

**Tab danh mục** (Tất cả, Quần áo, Giày, Dụng cụ tập, Phụ kiện): hàng tab gạch chân trên thẻ trắng, `role="tablist"`.
Đang chọn: chữ `#18181B` 600 + gạch dưới 3px `#EA580C` (3.56:1 trên trắng). Chưa chọn: `#52525B` 500, hover `#18181B`. Dưới 768px cuộn ngang trong chính hàng tab (không làm tràn trang).

**Chip size:** nút vuông 40×40, viền `#D4D4D8`, chữ 14px 600. Đã chọn: nền `#18181B`, chữ `#FAFAFA` (16.97:1), `aria-pressed="true"`
(hoặc nhóm radio). Không dùng cam cho chip để màu nhấn còn ý nghĩa. Wrap xuống dòng, không thu nhỏ.

**Thẻ sản phẩm:** thẻ trắng viền `#E4E4E7`, bo 8px, ảnh vuông 1:1 nền `#F4F4F5` (`object-fit: contain`, có `width/height`; chưa có ảnh thì ô thay thế theo danh mục, bố cục không đổi),
eyebrow danh mục (12px HOA, `#52525B`), tên (18px 600), mô tả 1 dòng (14px `#52525B`, cắt `…`), giá (Barlow Condensed 700 20px `#C2410C`),
chip size, bộ đếm số lượng, nút primary "Thêm vào giỏ" (khoá khi chưa chọn size).

**Bảng đơn:** shadcn `Table` trong thẻ trắng; tiêu đề cột nền `#F4F4F5`, chữ 12px 600 HOA `#52525B`, letter-spacing .04em;
dòng 44px, kẻ dưới `#E4E4E7`, hover nền `#FAFAFA`. Mã đơn monospace 8 ký tự. Tiền căn phải `tabular-nums`. Dưới 768px bọc `overflow-x-auto` **kèm `relative`**: nếu thiếu, phần tử `sr-only` (absolute) trong ô tiêu đề thoát khỏi vùng cuộn và làm trang tràn ngang ở 375px (đã gặp khi kiểm tra preview).

**Trạng thái màn hình:** đang tải = shadcn `Skeleton` (nền `#E4E4E7`) đúng kích thước nội dung, `aria-busy="true"`;
rỗng = icon 32px `#71717A` + 1 câu + 1 hành động ("Bạn chưa có đơn nào." + nút "Xem sản phẩm"); lỗi = Alert error + nút "Thử lại".

---

## 7. Ánh xạ sang biến CSS của shadcn/ui

shadcn/ui (CLI 4, Tailwind 4) đọc các biến dưới đây trong `:root` của `src/index.css`, rồi map sang Tailwind bằng
`@theme inline { --color-primary: var(--primary); … }`. Skill khuyên dùng OKLCH (`--stack shadcn`, "Use CSS variables for colors"); giá trị OKLCH tính từ hex.
Dự án chỉ có giao diện sáng: không khai báo `.dark`.

| Biến shadcn | Token FitGear | Hex | OKLCH | Ghi chú |
| --- | --- | --- | --- | --- |
| `--background` | `--fg-page` | `#F4F4F5` | `oklch(0.967 0 0)` | Nền `body` |
| `--foreground` | `--fg-text` | `#18181B` | `oklch(0.210 0.006 285.9)` | |
| `--card` | `--fg-surface` | `#FFFFFF` | `oklch(1 0 0)` | |
| `--card-foreground` | `--fg-text` | `#18181B` | `oklch(0.210 0.006 285.9)` | |
| `--popover` | `--fg-surface` | `#FFFFFF` | `oklch(1 0 0)` | |
| `--popover-foreground` | `--fg-text` | `#18181B` | `oklch(0.210 0.006 285.9)` | |
| `--primary` | `--fg-orange` | `#F97316` | `oklch(0.705 0.187 47.6)` | Nền nút chính |
| `--primary-foreground` | `--fg-text` | `#18181B` | `oklch(0.210 0.006 285.9)` | **Chữ tối**, 6.32:1 |
| `--secondary` | `--fg-page` | `#F4F4F5` | `oklch(0.967 0 0)` | Trung tính, không cam |
| `--secondary-foreground` | `--fg-text` | `#18181B` | `oklch(0.210 0.006 285.9)` | |
| `--muted` | `--fg-page` | `#F4F4F5` | `oklch(0.967 0 0)` | Nền tiêu đề bảng |
| `--muted-foreground` | `--fg-text-muted` | `#52525B` | `oklch(0.442 0.015 285.8)` | 7.73:1 trên trắng |
| `--accent` | `--fg-page` | `#F4F4F5` | `oklch(0.967 0 0)` | ⚠ shadcn dùng `accent` cho **hover** của menu/ghost, nên để trung tính. Cam là `primary` |
| `--accent-foreground` | `--fg-text` | `#18181B` | `oklch(0.210 0.006 285.9)` | |
| `--destructive` | `--fg-danger` | `#DC2626` | `oklch(0.577 0.215 27.3)` | Nền nút Hủy đơn |
| `--destructive-foreground` | | `#FFFFFF` | `oklch(1 0 0)` | Không còn trong CLI 4 mặc định; thêm để dùng cho nút destructive (4.83:1) |
| `--border` | `--fg-border` | `#E4E4E7` | `oklch(0.920 0.004 286.3)` | Viền thẻ, bảng |
| `--input` | `--fg-input` | `#71717A` | `oklch(0.552 0.014 285.9)` | Viền input, 4.83:1 (mặc định shadcn trùng `--border`, chỉ 1.27:1) |
| `--ring` | `--fg-orange-text` | `#C2410C` | `oklch(0.553 0.174 38.4)` | Focus ring, ≥ 4.71:1 |
| `--radius` | `--fg-radius-md` | `0.5rem` | | shadcn tính `--radius-sm` = `calc(var(--radius) - 4px)`; đặt lại `--radius-sm: 6px` |

**Biến riêng của FitGear** (cũng khai báo trong `:root`, map trong `@theme inline` để có `bg-status-paid`, `text-status-paid-foreground`…):

| Biến | Hex | OKLCH | Ghi chú |
| --- | --- | --- | --- |
| `--header` / `--header-foreground` / `--header-muted` | `#18181B` / `#FAFAFA` / `#A1A1AA` | `oklch(0.210 0.006 285.9)` / `oklch(0.985 0 0)` / `oklch(0.712 0.013 286.1)` | Header |
| `--primary-hover` | `#EA580C` | `oklch(0.646 0.194 41.1)` | Hover nút chính, gạch tab |
| `--price` | `#C2410C` | `oklch(0.553 0.174 38.4)` | Giá, link |
| `--skeleton` | `#E4E4E7` | `oklch(0.920 0.004 286.3)` | Skeleton (thấy được trên cả nền trang) |
| `--status-pending` / `--status-pending-foreground` / `--status-pending-border` | `#EFF6FF` / `#1D4ED8` / `#BFDBFE` | `oklch(0.970 0.014 254.6)` / `oklch(0.488 0.217 264.4)` / `oklch(0.882 0.057 254.1)` | |
| `--status-paid` / `-foreground` / `-border` | `#F0FDF4` / `#166534` / `#BBF7D0` | `oklch(0.982 0.018 155.8)` / `oklch(0.448 0.108 151.3)` / `oklch(0.925 0.081 156.0)` | Dùng chung cho payment SUCCESS |
| `--status-failed` / `-foreground` / `-border` | `#FEF2F2` / `#B91C1C` / `#FECACA` | `oklch(0.971 0.013 17.4)` / `oklch(0.505 0.190 27.5)` / `oklch(0.885 0.059 18.3)` | Dùng chung cho payment FAILED |
| `--status-cancelled` / `-foreground` / `-border` | `#F4F4F5` / `#52525B` / `#D4D4D8` | `oklch(0.967 0 0)` / `oklch(0.442 0.015 285.8)` / `oklch(0.871 0.005 286.3)` | Dùng chung cho payment CANCELLED |
| `--status-refunded` / `-foreground` / `-border` | `#F0FDFA` / `#0F766E` / `#99F6E4` | `oklch(0.984 0.014 180.7)` / `oklch(0.511 0.086 186.4)` / `oklch(0.910 0.093 180.4)` | Payment REFUNDED |
| `--alert-info` / `-foreground` / `-border` | `#EFF6FF` / `#1E40AF` / `#BFDBFE` | / `oklch(0.424 0.181 265.6)` / | |
| `--alert-warning` / `-foreground` / `-border` | `#FFFBEB` / `#92400E` / `#FDE68A` | `oklch(0.987 0.021 95.3)` / `oklch(0.473 0.125 46.2)` / `oklch(0.924 0.115 95.7)` | |
| `--alert-error` / `-foreground` / `-border` | `#FEF2F2` / `#991B1B` / `#FECACA` | / `oklch(0.444 0.161 26.9)` / | |

Ví dụ khi dựng frontend (Prompt 2):

```css
@theme inline {
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-status-paid: var(--status-paid);
  --color-status-paid-foreground: var(--status-paid-foreground);
  --font-display: "Barlow Condensed", ui-sans-serif, sans-serif;
  --font-sans: "Barlow", ui-sans-serif, system-ui, sans-serif;
  /* … tương tự cho các biến còn lại */
}
```

Gợi ý thành phần shadcn: `Button`, `Input` + `Field`/`FieldError` (React Hook Form), `Tabs`, `ToggleGroup` (chip size), `Badge` (biến thể status),
`Table`, `Pagination`, `Select`, `RadioGroup` (phương thức thanh toán), `Alert`, `AlertDialog` (xác nhận hủy đơn), `Sheet` (giỏ hàng dưới 1024px),
`Skeleton`, `Sonner` (toast, `aria-live="polite"`, tự tắt 3–5s).

---

## 8. Trải nghiệm (từ `--domain ux` và `--stack shadcn`)

- **Form** (`form validation`, `error summary validation`): label thật cho mọi input; validate khi blur; lỗi cụ thể dưới field
  + `aria-describedby` + `role="alert"`; submit có loading rồi thành công/lỗi; lỗi chung từ API (401, 409) đặt ngay trên nút submit hoặc ở field liên quan (409 → field Email).
  Dùng `Field` + `FieldError` của shadcn, không tự viết `<span>` lỗi rời.
- **Bảng đơn** (`order status table`, `data table badge`): `TableHeader/TableBody/TableRow` đầy đủ; dưới 768px bọc `overflow-x-auto`;
  pill trạng thái có icon + chữ; dòng admin bấm được thì cả dòng là link (có focus ring), không chỉ dựa vào hover.
- **Rỗng** (`empty state`): luôn có câu giải thích + hành động; không để vùng trắng.
- **Đang tải** (`loading skeleton`): `Skeleton` đúng kích thước nội dung để không giật bố cục; `aria-busy`; không spinner toàn trang.
  Tự làm mới đơn `PENDING` mỗi 2–3 giây **không** hiện skeleton lại (giữ dữ liệu cũ, chỉ cập nhật).
- **Trạng thái thay đổi**: khi pill đổi `PENDING → PAID`, thông báo bằng vùng `aria-live="polite"` một câu đầy đủ ("Đơn 7d9e… đã thanh toán"), không chuyển focus.

---

## 9. Anti-patterns (KHÔNG dùng)

Toàn bộ mục "Quy tắc chung" trong [`docs/design/ui-ux-pro-max-prompts.md`](../../ui-ux-pro-max-prompts.md) (lý do giao diện Stitch bị chê là "mùi AI"):

- ❌ **Không** gradient nền/chữ, không tím/indigo mặc định, không glassmorphism, không glow, không blob/hình trang trí ngẫu nhiên.
- ❌ **Không** emoji làm icon; chỉ dùng `lucide-react`, nét 1.5–2px, cỡ thống nhất.
- ❌ **Không** hero banner kiểu landing page ("Nâng tầm buổi tập của bạn" + 3 thẻ tính năng), không câu marketing bịa, không lorem ipsum.
- ❌ **Không** bo tròn to + bóng đổ đậm khắp nơi: bo góc 6–8px, viền 1px là chính, bóng nhẹ chỉ cho popover/dialog.
- ❌ Chỉ **một** màu nhấn (cam năng lượng), dùng tiết kiệm: nút chính, tab đang chọn, giá. Phần còn lại là trung tính.
- ❌ Số tiền **phải** dùng `tabular-nums`, căn phải trong bảng. Mã đơn/UUID dùng font monospace, hiện 8 ký tự đầu.
- ❌ Chỉ hiển thị dữ liệu backend **có**: danh mục, size, giá, mô tả 1 dòng, ảnh. **Không** có: đánh giá sao, tồn kho, giảm giá,
  màu sắc, thương hiệu, wishlist, ô tìm kiếm, phí ship, mã giảm giá, địa chỉ, avatar, chuông thông báo.
- ❌ Mọi chữ trên giao diện **phải** bằng tiếng Việt có dấu. Tiền: `1.490.000 đ` (dùng `Intl.NumberFormat('vi-VN')` + ` đ`). Ngày giờ: `09/12/2026 10:00` theo giờ máy.
- ❌ Mỗi màn hình **phải** có đủ trạng thái: đang tải (skeleton, không spinner toàn trang), rỗng, lỗi, thành công.
- ❌ **Phải** đạt WCAG AA: tương phản chữ ≥ 4.5:1, focus ring nhìn thấy, label thật cho mọi input, nút chỉ có icon phải có `aria-label`.

Thêm từ skill và từ điều chỉnh ở mục 1:

- ❌ Chữ trắng trên nút cam `#F97316`/`#EA580C` (2.80 / 3.56:1). Chữ cam `#F97316` trên nền sáng (2.80:1).
- ❌ Màu nhấn thứ hai (xanh lá CTA của skill), cam cho chip size hay hover menu (`--accent` của shadcn phải trung tính).
- ❌ Chỉ dùng màu để báo trạng thái: pill luôn có icon + chữ.
- ❌ Hover dịch chuyển bố cục (`translateY`, scale thẻ), `transition: all`, GSAP/hiệu ứng cuộn, `backdrop-filter: blur`.
- ❌ Gọi Google Fonts lúc chạy (`fonts.googleapis.com`); font tự host qua `@fontsource`.
- ❌ Placeholder thay label; lỗi chỉ báo bằng viền đỏ; lỗi chỉ ở đầu trang.
- ❌ Tràn ngang ở 375px (bảng bọc `overflow-x-auto`, tab danh mục cuộn trong hàng của nó).
- ❌ Bỏ focus ring (`outline: none` không có thay thế).

---

## 10. Checklist trước khi giao

- [ ] Màu lấy từ biến (`bg-primary`, `text-status-paid-foreground`…), không hex rời trong component
- [ ] Nút chính: nền cam, chữ tối; mỗi vùng chỉ một nút primary
- [ ] Pill trạng thái có icon + chữ tiếng Việt; PENDING có icon xoay, tắt khi reduced-motion
- [ ] Focus ring `#C2410C` nhìn thấy trên mọi phần tử tương tác (`#F97316` trong header)
- [ ] Input có label, lỗi dưới field + `aria-describedby`, validate khi blur
- [ ] Nút icon có `aria-label`; icon trang trí cạnh chữ có `aria-hidden="true"`
- [ ] Tiền `1.490.000 đ`, `tabular-nums`, căn phải trong bảng; mã đơn monospace 8 ký tự
- [ ] Đủ trạng thái tải (skeleton) / rỗng / lỗi / thành công
- [ ] `cursor: pointer` cho phần tử bấm được; disabled có `disabled` + opacity .5
- [ ] Không tràn ngang ở 375px; kiểm tra ở 375 / 768 / 1024 / 1440
- [ ] Không có thứ nằm trong danh sách "Không có" ở mục 9
