# Prompt thiết kế và dựng frontend FitGear bằng UI UX Pro Max (M5)

**FitGear** là shop đồ gym, fitness, sport: quần áo, giày, dụng cụ tập, phụ kiện.
Thay cho Google Stitch (07/12): thiết kế được làm **ngay trong code** bằng Claude Code + skill
[UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (cài ở `.claude/skills/`, bản CLI 2.15.0).

- Stack frontend (chốt 07/12): React 18 + Vite + TypeScript, **Tailwind CSS 4 + shadcn/ui**, lucide-react, React Router, Axios, TanStack Query.
- Bố cục: [wireframes.md](../wireframes.md). Dữ liệu: [api.md](../api.md) và `order-service/src/main/resources/db/migration/V3__fitness_catalogue.sql`.
- Kết quả thiết kế nằm ở `docs/design/design-system/fitgear/` (MASTER.md, pages/*.md, tokens.css, preview.html).

## Cách dùng

1. Mở một phiên Claude Code trong thư mục `D:\Study\Java\ECommerce`. Gõ `/` và kiểm tra có `ui-ux-pro-max` trong danh sách là skill đã sẵn sàng.
2. Dán **lần lượt** Prompt 0 → 9, mỗi prompt một lượt. Xem kết quả rồi mới dán prompt tiếp theo.
   - Prompt 0–1: chốt design system (chưa có code). Mở `preview.html` xem, chưa ưng thì sửa bằng prompt S1 ở cuối file.
   - Prompt 2–7: dựng từng màn hình với **dữ liệu giả** trong trang `/dev/design` (một trang gom mọi màn hình và mọi trạng thái để duyệt). Chưa cần backend.
   - Prompt 8: nối API thật qua Gateway (làm sau khi module `api-gateway` chạy được).
   - Prompt 9: rà soát UX lần cuối theo checklist của skill.
3. Nên mở phiên mới (`/clear`) giữa các nhóm prompt để ngữ cảnh gọn. Các prompt đều tự đọc lại `MASTER.md`, nên phiên mới vẫn giữ đúng phong cách.
4. Khi sửa, nói rõ chỉ đổi gì (mẫu S2 ở cuối file).

> Lưu ý Windows: script của skill phải chạy bằng `python`, không phải `python3` (lệnh `python3` trên máy này mở Microsoft Store).
> Prompt 0 đã ghi sẵn điều này; nếu Claude vẫn gọi `python3` và lỗi, nhắc lại: `Dùng python thay python3, đặt PYTHONIOENCODING=utf-8`.

---

## Quy tắc chung (Prompt 0 lưu vào MASTER.md; các prompt sau nhắc lại)

Đây là phần chống "mùi AI", lý do giao diện Stitch bị chê:

- **Không** gradient nền/chữ, không tím/indigo mặc định, không glassmorphism, không glow, không blob/hình trang trí ngẫu nhiên.
- **Không** emoji làm icon; chỉ dùng `lucide-react`, nét 1.5–2px, cỡ thống nhất.
- **Không** hero banner kiểu landing page ("Nâng tầm buổi tập của bạn" + 3 thẻ tính năng), không câu marketing bịa, không lorem ipsum.
- **Không** bo tròn to + bóng đổ đậm khắp nơi: bo góc 6–8px, viền 1px là chính, bóng nhẹ chỉ cho popover/dialog.
- Chỉ **một** màu nhấn (cam năng lượng), dùng tiết kiệm: nút chính, tab đang chọn, giá. Phần còn lại là trung tính.
- Số tiền dùng `tabular-nums`, căn phải trong bảng. Mã đơn/UUID dùng font monospace, hiện 8 ký tự đầu.
- Chỉ hiển thị dữ liệu backend **có**: danh mục, size, giá, mô tả 1 dòng, ảnh. **Không** có: đánh giá sao, tồn kho, giảm giá, màu sắc, thương hiệu, wishlist, ô tìm kiếm, phí ship, mã giảm giá, địa chỉ, avatar, chuông thông báo.
- Mọi chữ trên giao diện bằng tiếng Việt có dấu. Tiền: `1.490.000 đ` (dùng `Intl.NumberFormat('vi-VN')` + ` đ`). Ngày giờ: `09/12/2026 10:00` theo giờ máy.
- Mỗi màn hình có đủ trạng thái: đang tải (skeleton, không spinner toàn trang), rỗng, lỗi, thành công.
- Đạt WCAG AA: tương phản chữ ≥ 4.5:1, focus ring nhìn thấy, label thật cho mọi input, nút chỉ có icon phải có `aria-label`.

---

## Prompt 0: Design system (MASTER.md)

```text
Dùng skill ui-ux-pro-max để tạo design system cho frontend FitGear. Chưa viết code React ở bước này.

Bối cảnh: FitGear là shop online đồ gym/fitness/sport (quần áo tập, giày chạy/tập, dụng cụ tập, phụ kiện),
đồ án sinh viên Java microservices. Frontend: React 18 + Vite + TypeScript + Tailwind CSS 4 + shadcn/ui + lucide-react.
Người dùng: khách mua hàng (xem sản phẩm, đặt đơn, theo dõi đơn) và admin (xem mọi đơn). Desktop là chính, vẫn phải dùng được ở 375px.
Đọc trước: docs/wireframes.md, docs/api.md, docs/design/ui-ux-pro-max-prompts.md (mục "Quy tắc chung").

Trên máy Windows này: chạy script bằng `python` (không phải python3) và đặt PYTHONIOENCODING=utf-8.
Câu truy vấn gửi cho search.py viết bằng tiếng Anh.

Việc cần làm:
1. Chạy --design-system với truy vấn kiểu "sportswear gym fitness e-commerce store energetic" (thử 2–3 truy vấn, chọn kết quả hợp nhất),
   thêm --density 6 --motion 3 --variance 4. Tra thêm --domain typography, --domain ux ("form validation", "order status table",
   "empty state", "loading skeleton") và --stack shadcn để lấy hướng dẫn triển khai.
2. Điều chỉnh kết quả theo các ràng buộc sau, ghi rõ lý do vào MASTER.md:
   - Nền nội dung SÁNG (trang xám rất nhạt, thẻ trắng viền mảnh); header trên cùng gần đen để tạo tương phản thể thao.
   - Một màu nhấn cam năng lượng. Kiểm tra tương phản: nếu chữ trắng trên cam không đạt 4.5:1 thì dùng chữ tối trên nút cam,
     hoặc chọn sắc cam đậm hơn cho nút; in tỉ lệ tương phản ra để tôi xem.
   - Màu ngữ nghĩa cho trạng thái đơn (tag dạng pill, nền nhạt + chữ đậm màu, kèm icon để không chỉ dựa vào màu):
     PENDING xanh dương (icon xoay), PAID xanh lá, FAILED đỏ, CANCELLED xám.
     Trạng thái thanh toán: "Thành công" xanh lá, "Thất bại" đỏ, "Đã hoàn tiền" cyan/teal, "Đã hủy" xám.
   - Font: tiêu đề dạng condensed đậm, thân chữ sans dễ đọc; cả hai PHẢI hỗ trợ tiếng Việt và có trên @fontsource
     (tự host, không gọi Google Fonts lúc chạy). Gợi ý ban đầu: Barlow Condensed + Barlow; được đổi nếu có lý do.
   - Bo góc 6–8px, lưới 8px, mật độ vừa phải (bảng đơn hàng cần gọn).
   - Toàn bộ mục "Quy tắc chung" trong docs/design/ui-ux-pro-max-prompts.md đưa vào phần Anti-patterns của MASTER.md.
3. Lưu bằng --persist -p "FitGear" --output-dir docs/design → docs/design/design-system/fitgear/MASTER.md,
   rồi sửa tay MASTER.md cho đúng các điều chỉnh ở bước 2 (script bản 2.15.0 không có cờ --tokens/--preview).
   Tự viết thêm trong cùng thư mục:
   - tokens.css: biến CSS (:root) cho màu, font, cỡ chữ, khoảng cách, bo góc, bóng, thời lượng chuyển động.
   - preview.html: một file HTML tĩnh dùng tokens.css, hiển thị wordmark FitGear, bảng màu kèm tỉ lệ tương phản, thang chữ
     (có câu tiếng Việt có dấu), nút ở mọi trạng thái, input có lỗi, tab danh mục, chip size, badge trạng thái đơn và thanh toán,
     alert info/warning/error, một thẻ sản phẩm mẫu ("Giày chạy bộ đệm êm", 1.490.000 đ, size 39–44).
4. Bổ sung vào MASTER.md một bảng ánh xạ token sang biến CSS của shadcn/ui
   (--background, --foreground, --card, --primary, --primary-foreground, --muted, --border, --ring, --destructive, ...)
   và các biến riêng: --status-pending, --status-paid, --status-failed, --status-cancelled.
5. Trả lời ngắn: bảng màu cuối cùng (hex + tỉ lệ tương phản), font, đường dẫn preview.html để tôi mở bằng trình duyệt.
```

---

## Prompt 1: Ghi đè theo trang

```text
Đọc docs/design/design-system/fitgear/MASTER.md. Dùng skill ui-ux-pro-max (python, không python3) để tạo file ghi đè
cho từng trang bằng --persist -p "FitGear" --output-dir docs/design --page "<tên>"; chỉ ghi những điểm KHÁC MASTER.
Nếu script sinh nội dung chung chung, sửa tay cho đúng các ý dưới đây.

- auth: trang /login và /register. Bố cục chia đôi: nửa trái panel tối có wordmark FitGear, câu "Trang bị cho mọi buổi tập"
  và hoạ tiết hình học đơn giản (không ảnh người); nửa phải thẻ form rộng ~400px. Ở màn hình < 768px bỏ panel trái.
- shop: trang /. Lưới sản phẩm 4 cột (3 cột ở 1024px, 2 cột ở 768px, 1 cột ở 375px) + giỏ hàng cột phải sticky ~28%;
  dưới 1024px giỏ chuyển thành nút nổi mở Sheet từ cạnh phải. Chip chọn size, bộ đếm số lượng.
- orders: trang /orders, bảng dày đặc, tag trạng thái, phân trang.
- order-detail: trang /orders/:id, thanh tiến trình 3 bước (Tạo đơn → Thanh toán → Hoàn tất), thẻ sản phẩm, thẻ thanh toán,
  Alert đặt trong thẻ (không chặn cả trang) khi Payment không phản hồi.
- admin-orders: trang /admin/orders, 5 thẻ thống kê nhỏ, thanh lọc, bảng có hover cả dòng.

Trả lời: danh sách file đã tạo và 1 dòng tóm tắt mỗi file.
```

---

## Prompt 2: Khởi tạo frontend + khung giao diện + trang duyệt thiết kế

```text
Đọc docs/design/design-system/fitgear/MASTER.md và plan.md (mục M5). Dùng skill ui-ux-pro-max và ui-styling.

Tạo thư mục frontend/ (Vite + React 18 + TypeScript, npm):
1. Tailwind CSS 4 (plugin @tailwindcss/vite), shadcn/ui (npx shadcn@latest init, style new-york, alias @/),
   lucide-react, react-router-dom, @tanstack/react-query, axios, font qua @fontsource theo MASTER.md.
   Cài các component shadcn cần dùng: button, input, label, card, badge, tabs, table, select, radio-group, alert,
   alert-dialog, popover, separator, skeleton, sheet, sonner, pagination, dropdown-menu.
2. Đưa tokens.css của design system vào src/index.css, ánh xạ sang biến shadcn theo bảng trong MASTER.md.
   Không dùng màu hex trực tiếp trong component, chỉ dùng biến/lớp Tailwind theo token.
3. Thành phần dùng chung trong src/components/:
   - AppHeader (header gần đen 64px: logo wordmark FitGear + icon dumbbell của lucide; menu "Sản phẩm", "Đơn của tôi" cho CUSTOMER,
     "Quản lý đơn hàng" + badge "Admin" cho ADMIN; bên phải tên người dùng và nút "Đăng xuất"; không ô tìm kiếm, không avatar).
   - OrderStatusBadge, PaymentStatusBadge (màu + icon theo MASTER), Money (định dạng vi-VN + " đ", tabular-nums),
     ShortId (8 ký tự đầu, monospace, có nút copy với aria-label), ProductImage (ảnh /img/products/*.png;
     nếu ảnh lỗi thì hiện ô nền trung tính với icon lucide theo danh mục, giữ đúng tỉ lệ 1:1, không lệch bố cục).
   - EmptyState, ErrorAlert.
4. Dữ liệu giả trong src/dev/fixtures.ts, đúng kiểu dữ liệu của docs/api.md: 12 sản phẩm lấy từ V3__fitness_catalogue.sql
   (tên, mô tả, giá, danh mục, sizes, image_url), đơn hàng mẫu đủ 4 trạng thái, thanh toán mẫu.
5. Trang /dev/design (chỉ có khi import.meta.env.DEV): mục lục bên trái, bên phải hiển thị từng màn hình ở từng trạng thái
   (mỗi biến thể một khung có tiêu đề, ví dụ "5d. Chi tiết đơn — Payment không phản hồi").
   Bước này chỉ cần: bảng màu, typography, các badge, nút (primary/outline/destructive/link, disabled, loading), input, alert.
6. Chạy `npm run build` phải pass. Thêm cấu hình preview "frontend" vào .claude/launch.json (npm run dev, cổng 5173),
   mở /dev/design trong trình duyệt và chụp màn hình để tự kiểm tra; sửa nếu lệch MASTER.md.
Không làm trang đăng nhập hay gọi API ở bước này.
```

---

## Prompt 3: Đăng nhập, đăng ký

```text
Đọc docs/design/design-system/fitgear/MASTER.md và pages/auth.md (pages ghi đè MASTER). Dùng skill ui-ux-pro-max, ui-styling.

Tách component trình bày (nhận props) khỏi trang lấy dữ liệu: src/features/auth/LoginForm.tsx, RegisterForm.tsx.
- /login: tiêu đề "Đăng nhập"; "Email" (placeholder "you@example.com"), "Mật khẩu" (nút hiện/ẩn có aria-label);
  nút chính full-width "Đăng nhập"; dòng "Chưa có tài khoản? Đăng ký". Không đăng nhập mạng xã hội, không quên mật khẩu.
- /register: "Tạo tài khoản"; "Họ tên", "Email", "Mật khẩu" (gợi ý "Tối thiểu 8 ký tự"), "Nhập lại mật khẩu";
  nút "Đăng ký"; dòng "Đã có tài khoản? Đăng nhập".
- Validate phía client bằng react-hook-form + zod, lỗi hiện ngay dưới từng ô, đỏ, có aria-describedby.
  Lỗi từ server (409 EMAIL_ALREADY_EXISTS, 400 VALIDATION_ERROR có errors[]) gán vào đúng ô.
- Nút submit: disabled + spinner khi đang gửi; cho phép trình quản lý mật khẩu điền (autocomplete đúng).
Thêm vào /dev/design các biến thể: 1. Đăng nhập; 1a. Sai mật khẩu (Alert đỏ "Email hoặc mật khẩu không đúng" ngay trên nút);
1b. Hết phiên (Alert vàng "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại" đầu thẻ); 2. Đăng ký;
2a. Lỗi validate ("Email đã được sử dụng", "Mật khẩu nhập lại không khớp"); 2b. Đang gửi.
Kiểm tra ở 1440px và 375px bằng trình duyệt, chụp màn hình tự soát, rồi `npm run build`.
```

---

## Prompt 4: Sản phẩm + giỏ hàng

```text
Đọc MASTER.md và pages/shop.md trong docs/design/design-system/fitgear/. Dùng skill ui-ux-pro-max, ui-styling.

Trang / (CUSTOMER), component trình bày trong src/features/shop/:
- Tiêu đề "Sản phẩm", tab danh mục: "Tất cả", "Quần áo" (APPAREL), "Giày" (FOOTWEAR), "Dụng cụ tập" (EQUIPMENT), "Phụ kiện" (ACCESSORIES).
- ProductCard: ảnh vuông, nhãn danh mục nhỏ màu xám, tên đậm, mô tả 1 dòng (cắt bằng line-clamp), giá màu nhấn;
  sản phẩm có size: hàng chip "Size" (chọn một); sản phẩm không size: chữ xám "Một cỡ";
  bộ đếm số lượng (1–10) và nút "Thêm vào giỏ" (disabled kèm gợi ý "Chọn size" khi chưa chọn size).
  Thêm cùng sản phẩm + cùng size thì cộng dồn số lượng trong giỏ.
- CartPanel: tiêu đề "Giỏ hàng", mỗi dòng ảnh nhỏ, tên, "Size 42" (nếu có), bộ đếm, thành tiền, nút xoá (aria-label "Xoá ...");
  "Tổng cộng" to và đậm; "Phương thức thanh toán": radio "Thẻ tín dụng", "Ví điện tử", "Chuyển khoản" (giá trị theo api.md);
  nút chính "Đặt hàng". Giỏ lưu ở localStorage. Dưới 1024px giỏ là nút nổi có số lượng, mở Sheet.
- Đặt hàng thành công: toast "Đã tạo đơn" và chuyển tới /orders/:id.
Biến thể trong /dev/design: 3. Tất cả sản phẩm, giỏ có 2 dòng; 3a. Tab Giày, một thẻ đã chọn size 42;
3b. Giỏ rỗng ("Giỏ hàng trống", nút Đặt hàng disabled); 3c. Đặt hàng lỗi 503 (Alert đỏ "Hệ thống đang bận, vui lòng thử lại sau"
trong thẻ giỏ, giỏ giữ nguyên); 3d. Đang tải (skeleton lưới); 3e. Màn hình 375px.
Kiểm tra trong trình duyệt ở 1440/1024/375px, rồi `npm run build`.
```

---

## Prompt 5: Đơn của tôi

```text
Đọc MASTER.md và pages/orders.md. Dùng skill ui-ux-pro-max, ui-styling.

Trang /orders (CUSTOMER), component trong src/features/orders/:
- Tiêu đề "Đơn của tôi"; cùng hàng, bên phải: Select "Trạng thái" (Tất cả, PENDING, PAID, FAILED, CANCELLED; nhãn tiếng Việt
  đặt cạnh mã trạng thái cho dễ hiểu).
- Bảng trong thẻ: "Mã đơn" (ShortId), "Ngày tạo", "Số sản phẩm", "Phương thức", "Tổng tiền" (căn phải), "Trạng thái" (badge),
  cột cuối link "Xem". Cả dòng bấm được (cursor-pointer, hover), vẫn điều hướng được bằng bàn phím.
- Phân trang theo page/size của api.md. Dưới 768px bảng chuyển thành danh sách thẻ.
Biến thể trong /dev/design: 4. Đủ 4 trạng thái (5 dòng); 4a. Chưa có đơn (EmptyState "Bạn chưa có đơn hàng nào", nút "Mua sắm ngay");
4b. Đang tải (skeleton dòng); 4c. Lỗi tải (ErrorAlert + nút "Thử lại").
Kiểm tra trong trình duyệt, rồi `npm run build`.
```

---

## Prompt 6: Chi tiết đơn (màn hình quan trọng nhất khi demo Saga + Circuit Breaker)

```text
Đọc MASTER.md và pages/order-detail.md. Dùng skill ui-ux-pro-max, ui-styling. Đọc docs/api.md phần GET /orders/{id}
(khối payment, trường available khi Circuit Breaker mở) và docs/circuit-breaker.md.

Trang /orders/:id, component trong src/features/orders/OrderDetailView.tsx:
- Link "Quay lại"; tiêu đề "Đơn hàng <ShortId>" + OrderStatusBadge; dòng xám "Tạo lúc ...".
- Thanh tiến trình 3 bước tự dựng (shadcn không có Steps): "Tạo đơn" → "Thanh toán" → "Hoàn tất"; có trạng thái xong / đang chạy /
  lỗi / chờ; có aria-current cho bước hiện tại.
- Thẻ "Sản phẩm": bảng "Sản phẩm" (ảnh nhỏ + tên), "Size" ("—" nếu không có), "Đơn giá", "Số lượng", "Thành tiền"; "Tổng cộng" căn phải.
- Thẻ "Thanh toán": danh sách mô tả 2 cột: "Phương thức", "Trạng thái" (PaymentStatusBadge), "Mã thanh toán", "Thời gian", "Số tiền".
- Nút "Hủy đơn" (destructive outline) chỉ khi PENDING hoặc PAID, mở AlertDialog "Hủy đơn này?" với mô tả
  "Đơn đã thanh toán sẽ được hoàn tiền." (chỉ hiện câu này khi PAID), nút "Không" và "Hủy đơn".
- Khi đơn PENDING: tự làm mới mỗi 2 giây (sẽ dùng refetchInterval của TanStack Query ở Prompt 8), dừng khi đổi trạng thái;
  vùng trạng thái có aria-live="polite" để đọc thông báo khi đổi.
Biến thể trong /dev/design:
5. PAID (cả 3 bước xong); 5a. PENDING (bước 2 đang chạy, thẻ Thanh toán là Alert xanh "Đang xử lý thanh toán, trang sẽ tự cập nhật...");
5b. FAILED (bước 2 lỗi, Alert đỏ "Thanh toán thất bại: <lý do từ backend>", không có nút hủy);
5c. CANCELLED + "Đã hoàn tiền" (bước 3 thành "Đã hủy" màu xám, không có nút hủy);
5d. Payment không phản hồi (Circuit Breaker mở): mọi thứ giữ nguyên, riêng thẻ Thanh toán là Alert vàng
"Không lấy được thông tin thanh toán, đang thử lại..." + nút "Thử lại"; phải trông như sự cố nhỏ, cục bộ, không chặn trang;
5e. Hộp thoại xác nhận hủy đang mở.
Kiểm tra trong trình duyệt, rồi `npm run build`.
```

---

## Prompt 7: Admin + trang 403

```text
Đọc MASTER.md và pages/admin-orders.md. Dùng skill ui-ux-pro-max, ui-styling.

- /admin/orders (ADMIN): header kiểu admin (menu "Quản lý đơn hàng", badge "Admin"). Tiêu đề "Quản lý đơn hàng";
  5 thẻ thống kê nhỏ "Tổng", "PENDING", "PAID", "FAILED", "CANCELLED" (số to, nhãn nhỏ, màu theo trạng thái;
  nếu api.md không có API thống kê thì tính từ trang hiện tại và ghi chú rõ trong code).
  Thanh lọc: Select "Trạng thái", Input "User ID" (placeholder "Nhập UUID người dùng"), nút "Lọc", nút "Xóa lọc".
  Bảng: "Mã đơn", "User ID" (ShortId), "Ngày tạo", "Số sản phẩm", "Phương thức", "Tổng tiền", "Trạng thái"; bấm dòng mở chi tiết.
  Không email/tên người dùng (API chỉ trả userId), không biểu đồ, không sửa/xoá.
- Trang 403: căn giữa, icon khoá lucide, "403", "Bạn không có quyền truy cập trang này", nút "Về trang chủ".
- Trang 404 cùng phong cách: "Không tìm thấy trang".
Biến thể trong /dev/design: 6. Admin có dữ liệu; 6a. Admin đang tải; 7. 403; 7a. 404.
Kiểm tra trong trình duyệt, rồi `npm run build`.
```

---

## Prompt 8: Nối API thật (sau khi `api-gateway` chạy)

```text
Đọc plan.md mục M5, docs/api.md. Frontend chỉ gọi Gateway http://localhost:8080 (khi dev dùng proxy của Vite để tránh CORS).

1. src/lib/api.ts: Axios instance, gắn Authorization: Bearer <jwt> từ localStorage; 401 → xoá token, chuyển /login?expired=1
   (trang login hiện biến thể 1b); chuẩn hoá lỗi { code, message, errors? } theo api.md.
2. AuthContext: lưu token, giải mã claims (sub, email, roles) để hiện tên và chặn route; RequireAuth, RequireRole("ROLE_ADMIN")
   → 403. Sau đăng nhập: ADMIN vào /admin/orders, CUSTOMER vào /.
3. Hook TanStack Query cho từng API; trang lấy dữ liệu bọc các component trình bày đã làm ở Prompt 3–7, KHÔNG viết lại giao diện.
   Chi tiết đơn: refetchInterval 2000 khi PENDING; khối payment available=false hoặc lỗi 503 PAYMENT_UNAVAILABLE → biến thể 5d.
4. Chạy cả hệ thống (docker compose + 3 service + gateway), tự đi luồng trên trình duyệt:
   đăng ký → đăng nhập → thêm 2 sản phẩm (1 có size) → đặt hàng → thấy PENDING rồi PAID → hủy → CANCELLED/Đã hoàn tiền.
   Sau đó đặt PAYMENT_FAILURE_RATE=1 để thấy FAILED. Báo lại kết quả từng bước.
5. `npm run build` pass; cập nhật checklist M5 trong plan.md.
```

---

## Prompt 9: Rà soát UX lần cuối

```text
Dùng skill ui-ux-pro-max ở chế độ review. Đọc MASTER.md và các file pages/. Rà toàn bộ frontend/src và mọi màn hình trong /dev/design
theo checklist của skill (Accessibility, Touch & Interaction, Forms & Feedback, Typography & Color, Layout & Responsive, Animation)
và mục "Quy tắc chung" trong docs/design/ui-ux-pro-max-prompts.md (đặc biệt các dấu hiệu "mùi AI").
Mở từng màn hình trong trình duyệt ở 1440px và 375px. Liệt kê lỗi theo mức độ (nặng → nhẹ), mỗi lỗi có file:dòng, rồi sửa
các lỗi nặng và vừa. Không thêm tính năng mới. Kết thúc bằng `npm run build`.
```

---

## Mẫu sửa nhanh

**S1. Đổi design system khi chưa ưng `preview.html`**

```text
Đọc docs/design/design-system/fitgear/MASTER.md. Tôi chưa ưng: <mô tả, ví dụ "cam quá chói", "font tiêu đề hẹp quá khó đọc">.
Dùng skill ui-ux-pro-max (--domain color / --domain typography, python) đề xuất 2 phương án khác, cho tôi xem bảng so sánh,
tôi chọn xong mới sửa MASTER.md, tokens.css và preview.html (không chạy --persist --force nếu tôi chưa đồng ý).
```

**S2. Sửa một chỗ trên một màn hình**

```text
Chỉ sửa <component/màn hình, ví dụ "CartPanel ở biến thể 3">: <thay đổi>. Giữ nguyên mọi thứ khác.
Tuân theo MASTER.md, kiểm tra lại trong /dev/design, rồi npm run build.
```

**S3. Thấy giao diện "mùi AI"**

```text
Màn hình <tên> trông chung chung, kiểu AI. Dùng skill ui-ux-pro-max soát theo mục "Quy tắc chung" của
docs/design/ui-ux-pro-max-prompts.md, chỉ ra cụ thể chỗ nào phạm (file:dòng), đề xuất cách sửa, sửa xong chụp lại để so sánh.
```

---

## Ảnh sản phẩm

Đặt ảnh thật (PNG vuông, nền sáng trung tính, cùng góc chụp) vào `frontend/public/img/products/` với đúng tên trong
`V3__fitness_catalogue.sql`:

`bottle-1l.png`, `dumbbell-5kg.png`, `gym-gloves.png`, `jump-rope.png`, `lifting-belt.png`, `resistance-bands.png`,
`running-shoes.png`, `running-shorts.png`, `sports-bra.png`, `training-shoes.png`, `training-tee.png`, `yoga-mat.png`.

Chưa có ảnh thì `ProductImage` hiện ô thay thế theo danh mục, bố cục không vỡ. Ảnh tải từ nguồn miễn phí bản quyền
(ví dụ Unsplash, Pexels) phải ghi nguồn trong `frontend/public/img/products/CREDITS.md`.

## Ảnh chụp màn hình (cho README và video)

Không bắt buộc. Khi cần: mở `/dev/design` hoặc từng trang, DevTools → `Ctrl+Shift+P` → "Capture full size screenshot",
lưu vào `docs/design/screens/` theo số biến thể (ví dụ `5d-detail-cb-fallback.png`).
