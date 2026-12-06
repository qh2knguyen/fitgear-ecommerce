# Prompt Google Stitch cho frontend FitGear (M5)

**FitGear** là shop đồ gym, fitness, sport: quần áo, giày, dụng cụ tập, phụ kiện.
Stitch chỉ dùng để **thiết kế giao diện và chốt màu sắc**. Code vẫn viết bằng React + Ant Design 5 ([plan.md](../../plan.md), mục M5).
Bố cục bám theo [wireframes.md](../wireframes.md), dữ liệu bám theo [api.md](../api.md) và `V3__fitness_catalogue.sql`.

## Cách dùng

1. Tạo **một** project Stitch, chọn thiết bị **Web**. Mọi màn hình nằm chung project để cùng phong cách.
2. Dán **Prompt 0** trước. Màn hình đó chỉ để chốt phong cách; nếu chưa ưng, sửa bằng chat trước khi làm tiếp.
3. Dán lần lượt Prompt 1 → 7. Mỗi prompt tạo một màn hình. Các biến thể (lỗi, rỗng, fallback) thì chọn màn hình gốc rồi gửi đoạn **Biến thể** tương ứng.
4. Khi sửa, nói rõ chỉ đổi gì, ví dụ: `Only change the cart panel: ... Keep everything else unchanged.`
5. Nếu Stitch tự thêm thứ backend không có (ô tìm kiếm, đánh giá sao, tồn kho, mã giảm giá, phí ship, màu sắc sản phẩm, wishlist, avatar, chuông thông báo...), yêu cầu xoá đi.
   Backend **có**: danh mục, size, giá, mô tả 1 dòng, ảnh. **Không có**: màu, thương hiệu, tồn kho, giảm giá.
6. Xuất kết quả theo mục [Xuất kết quả](#xuất-kết-quả) ở cuối file.

Prompt viết bằng tiếng Anh để Stitch hiểu thuật ngữ thiết kế chính xác hơn; mọi chữ hiển thị trên giao diện được ghi sẵn bằng tiếng Việt trong dấu ngoặc kép.

---

## Prompt 0: Phong cách chung

```text
Design a desktop web app (1440px wide) for "FitGear", an online store for gym, fitness and sports gear
(training apparel, running and training shoes, workout equipment, accessories like gloves and lifting belts).
This first screen is a style guide only: show the logo wordmark, color palette, typography scale, buttons, inputs,
selects, category tabs, tags, alerts and one sample product card.

Mood: energetic, athletic, confident, but clean and easy to scan, like a modern sportswear store.
Hard constraints (the design will be rebuilt with Ant Design 5 React components, so stay close to its structure):
- Light theme for content: very light gray page background, white cards with subtle border and small shadow.
  Near-black (#111827-ish) for the top header bar and headings to give a strong sporty contrast.
- One vivid primary accent color used for primary buttons, active tabs and prices (choose an energetic orange or an electric lime/green; keep text on it readable).
- Standard semantic colors besides the accent: success green, warning amber, error red, info blue, neutral gray.
- Corner radius 8px. Spacing on an 8px grid. A bold, slightly condensed sans-serif for headings and a clean sans-serif for body text; both must support Vietnamese diacritics (e.g. Be Vietnam Pro, Inter, Barlow).
- Logo: wordmark "FitGear" with a simple geometric icon (e.g. a dumbbell or lightning mark). No real brand logos.
- All UI text is in Vietnamese. Money is Vietnamese dong with dot thousand separators and a trailing "đ", e.g. "1.490.000 đ".
- Order status tags (pill shape, light tinted background + colored text):
  "PENDING" blue with a small spinning icon, "PAID" green, "FAILED" red, "CANCELLED" gray.
- Payment status labels: "Thành công" green, "Thất bại" red, "Đã hoàn tiền" purple or cyan, "Đã hủy" gray.
- Category tabs: "Tất cả", "Quần áo", "Giày", "Dụng cụ tập", "Phụ kiện".
- Size picker: a small row of selectable size chips (e.g. S M L XL, or 39 40 41 42 43 44), one selected.
- Buttons: primary (filled accent), default (outlined), danger (red outline), link. Show disabled and loading states.
- Alerts: info, warning, error, each with an icon and one line of text.
- Product photos: clean studio shots on a light neutral background, consistent framing. No people-heavy lifestyle banners.
```

---

## Prompt 1: Đăng nhập `/login`

```text
Using the same style, design the login page "/login".
- Split layout: left half is a dark panel with the "FitGear" wordmark, the tagline "Trang bị cho mọi buổi tập" and a subtle athletic photo or pattern;
  right half is the light gray page with a centered white card about 400px wide.
- Card title: "Đăng nhập".
- Fields: "Email" (placeholder "you@example.com"), "Mật khẩu" (password input with show/hide eye icon).
- Full-width primary button "Đăng nhập".
- Below the button: "Chưa có tài khoản? " followed by link "Đăng ký".
- No social login, no "remember me", no "forgot password".
```

**Biến thể 1a: sai mật khẩu**

```text
Variant of the login page: the button was pressed and failed.
Show a red error Alert inside the card, directly above the "Đăng nhập" button: "Email hoặc mật khẩu không đúng". Fields keep their values.
```

**Biến thể 1b: hết phiên**

```text
Variant of the login page: the user was redirected because the session expired.
Show an amber warning Alert at the top of the card: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại". Form is empty.
```

---

## Prompt 2: Đăng ký `/register`

```text
Using the same style, design the registration page "/register". Same split layout as the login page.
- Card title: "Tạo tài khoản".
- Fields, stacked, labels above inputs: "Họ tên", "Email", "Mật khẩu" (helper text "Tối thiểu 8 ký tự"), "Nhập lại mật khẩu".
- Full-width primary button "Đăng ký".
- Below: "Đã có tài khoản? " followed by link "Đăng nhập".
- No phone number, no address, no body measurements, no terms checkbox.
```

**Biến thể 2a: lỗi validate**

```text
Variant of the register page with field errors shown inline in red under each field:
- "Email": red border, message "Email đã được sử dụng".
- "Nhập lại mật khẩu": red border, message "Mật khẩu nhập lại không khớp".
Other fields are valid and filled.
```

---

## Layout chung sau khi đăng nhập

Prompt 3–7 dùng chung header này. Nếu Stitch vẽ header khác nhau giữa các màn hình, gửi lại đoạn sau:

```text
Use exactly this header on every signed-in page: near-black top bar, 64px high, full width.
Left: FitGear logo. Next to it, horizontal menu items for a customer: "Sản phẩm", "Đơn của tôi" (the current page is highlighted with the accent color).
Right: the user's full name "Alice Nguyen" and an outlined light button "Đăng xuất".
No search bar, no cart icon, no notification bell, no avatar picture.
```

---

## Prompt 3: Sản phẩm + giỏ hàng `/` (CUSTOMER)

```text
Using the same style and the shared header (menu item "Sản phẩm" active), design the shop page "/".
Two-column layout: product area on the left (about 72%), cart panel on the right (about 28%, sticky).

Left:
- Page title "Sản phẩm", then category tabs: "Tất cả" (active), "Quần áo", "Giày", "Dụng cụ tập", "Phụ kiện".
- A grid of product cards, 4 per row. Each card: square product photo, a small gray category label, product name (bold),
  one-line gray description, price in the accent color, then:
  - for products WITH sizes: a row of size chips labeled "Size" (none selected yet, except where noted);
  - for one-size products: small gray text "Một cỡ" instead of the size row;
  then a small quantity stepper (default 1) and a button "Thêm vào giỏ" (disabled until a size is chosen for sized products).
Use exactly these 12 products (category label in brackets):
1. "Áo bra thể thao nữ" [Quần áo] — "Nâng đỡ vừa, mút đệm tháo rời" — 320.000 đ — sizes S M L
2. "Áo thun tập gym thoáng khí" [Quần áo] — "Vải co giãn 4 chiều, thấm hút mồ hôi nhanh" — 250.000 đ — sizes S M L XL, "M" selected
3. "Bình nước thể thao 1 L" [Phụ kiện] — "Nhựa Tritan không BPA, nắp bật một tay" — 150.000 đ — one size
4. "Bộ dây kháng lực 5 mức" [Dụng cụ tập] — "5 dây kèm tay cầm, quai cổ chân và túi đựng" — 320.000 đ — one size
5. "Dây nhảy tốc độ" [Dụng cụ tập] — "Cáp thép bọc nhựa, chỉnh được độ dài" — 120.000 đ — one size
6. "Đai lưng tập tạ" [Phụ kiện] — "Da PU bản 10 cm, khoá cài kim loại" — 450.000 đ — sizes S M L XL
7. "Găng tay tập gym có quấn cổ tay" [Phụ kiện] — "Da tổng hợp, lòng bàn tay đệm silicon" — 220.000 đ — sizes S M L XL
8. "Giày chạy bộ đệm êm" [Giày] — "Đế EVA êm chân, mũ giày dệt thoáng khí" — 1.490.000 đ — sizes 39 40 41 42 43 44
9. "Giày tập gym đế bằng" [Giày] — "Đế cao su phẳng, bám sàn khi squat và deadlift" — 1.190.000 đ — sizes 39 40 41 42 43 44
10. "Quần short chạy bộ 2 lớp" [Quần áo] — "Lớp lót bó bên trong, túi khoá kéo sau lưng" — 290.000 đ — sizes S M L XL
11. "Tạ tay bọc cao su 5 kg" [Dụng cụ tập] — "Cặp 2 quả, tay cầm nhám chống trơn" — 450.000 đ — one size
12. "Thảm tập yoga TPE 6 mm" [Dụng cụ tập] — "183 x 61 cm, hai mặt chống trượt" — 390.000 đ — one size
No ratings, no stock count, no discount badges, no color options, no brand names, no search, no wishlist.

Right: card titled "Giỏ hàng" containing 2 lines, each with a small thumbnail:
- "Giày chạy bộ đệm êm", gray text "Size 42", x1 — 1.490.000 đ
- "Tạ tay bọc cao su 5 kg", x2 — 900.000 đ
Each line has a small quantity stepper and a trash icon button.
Divider, then "Tổng cộng" with "2.390.000 đ" large and bold.
Then "Phương thức thanh toán" with a vertical radio group: "Thẻ tín dụng" (selected), "Ví điện tử", "Chuyển khoản".
Full-width primary button "Đặt hàng".
No shipping fee, no voucher field, no address form.
```

**Biến thể 3a: lọc theo danh mục Giày**

```text
Variant: the "Giày" tab is active. The grid shows only "Giày chạy bộ đệm êm" and "Giày tập gym đế bằng".
On the first card, size "42" is selected and the "Thêm vào giỏ" button is enabled; on the second card no size is selected and the button is disabled with a small hint "Chọn size".
Cart unchanged.
```

**Biến thể 3b: giỏ rỗng**

```text
Variant: the cart is empty. The cart card shows a small empty-state icon and the text "Giỏ hàng trống", total "0 đ", and the "Đặt hàng" button is disabled.
```

**Biến thể 3c: hệ thống bận (503)**

```text
Variant: placing the order failed because a backend service is down.
Show a red error Alert at the top of the cart card: "Hệ thống đang bận, vui lòng thử lại sau". The cart content stays, the "Đặt hàng" button is enabled again.
```

---

## Prompt 4: Đơn của tôi `/orders` (CUSTOMER)

```text
Using the same style and the shared header (menu item "Đơn của tôi" active), design the page "/orders".
- Title "Đơn của tôi". On the same row, right-aligned: a select labeled "Trạng thái" with value "Tất cả" (options: Tất cả, PENDING, PAID, FAILED, CANCELLED).
- A table inside a white card, columns:
  "Mã đơn" (short id in monospace), "Ngày tạo", "Số sản phẩm", "Phương thức", "Tổng tiền" (right-aligned), "Trạng thái" (status tag), and a last column with link "Xem".
- 5 rows covering every status:
  7d9e1c4a | 09/12/2026 10:00 | 3 | Thẻ tín dụng | 2.390.000 đ | PENDING
  51ab90e2 | 09/12/2026 09:40 | 3 | Ví điện tử | 1.690.000 đ | PAID
  0c3f7b11 | 08/12/2026 21:10 | 1 | Chuyển khoản | 1.490.000 đ | FAILED
  e48a2d06 | 08/12/2026 18:25 | 1 | Thẻ tín dụng | 390.000 đ | CANCELLED
  b2c95f30 | 07/12/2026 08:05 | 4 | Ví điện tử | 880.000 đ | PAID
- Pagination at the bottom right: "< 1 2 3 >".
- No export button, no date range picker, no bulk actions, no product thumbnails in the table.
```

**Biến thể 4a: chưa có đơn**

```text
Variant: the customer has no orders. Replace the table with an empty state: a simple sports-themed icon, text "Bạn chưa có đơn hàng nào", and a primary button "Mua sắm ngay".
```

---

## Prompt 5: Chi tiết đơn `/orders/:id`

Màn hình quan trọng nhất khi demo (Saga và Circuit Breaker). Tạo bản PAID trước, rồi làm các biến thể.

```text
Using the same style and the shared header, design the order detail page "/orders/51ab90e2" for a PAID order.
- Top: link "< Quay lại". Then the title "Đơn hàng 51ab90e2" with the status tag "PAID" next to it, and the line "Tạo lúc 09/12/2026 09:40" in gray.
- A horizontal steps component with 3 steps, all completed: "Tạo đơn" → "Thanh toán" → "Hoàn tất".
- Card "Sản phẩm": table with columns "Sản phẩm" (small thumbnail + name), "Size", "Đơn giá", "Số lượng", "Thành tiền":
  Giày tập gym đế bằng | 41 | 1.190.000 đ | 1 | 1.190.000 đ
  Áo thun tập gym thoáng khí | L | 250.000 đ | 2 | 500.000 đ
  Below the table, right-aligned: "Tổng cộng 1.690.000 đ" (bold, large).
- Card "Thanh toán": a two-column description list:
  "Phương thức": Ví điện tử | "Trạng thái": Thành công (green)
  "Mã thanh toán": c4d5e6f7 | "Thời gian": 09/12/2026 09:40:03
  "Số tiền": 1.690.000 đ
- Bottom right: danger button "Hủy đơn".
- Also show, as an overlay anchored to the "Hủy đơn" button, a small confirmation popover:
  title "Hủy đơn này?", text "Đơn đã thanh toán sẽ được hoàn tiền.", buttons "Không" and "Hủy đơn" (danger).
No shipping address, no tracking, no invoice download, no chat with seller, no "buy again".
```

**Biến thể 5a: PENDING (đang chờ thanh toán)**

```text
Variant for a PENDING order "7d9e1c4a" (items: "Giày chạy bộ đệm êm" size 42 x1 1.490.000 đ, "Tạ tay bọc cao su 5 kg" size "—" x2 900.000 đ, total 2.390.000 đ, Thẻ tín dụng):
- Status tag "PENDING" with spinner.
- Steps: "Tạo đơn" completed, "Thanh toán" in progress (spinning icon), "Hoàn tất" waiting.
- The "Thanh toán" card shows an info Alert with a spinner: "Đang xử lý thanh toán, trang sẽ tự cập nhật..." instead of the description list.
- The "Hủy đơn" danger button is visible, no popover open.
```

**Biến thể 5b: FAILED**

```text
Variant for a FAILED order "0c3f7b11" (one item: "Giày chạy bộ đệm êm" size 40 x1, total 1.490.000 đ):
- Status tag "FAILED".
- Steps: "Tạo đơn" completed, "Thanh toán" in error state (red X), "Hoàn tất" waiting.
- A red error Alert under the title: "Thanh toán thất bại: Bank transfer rejected (simulated)" (the reason text comes from the backend as-is).
- "Thanh toán" card: "Phương thức": Chuyển khoản, "Trạng thái": Thất bại (red).
- No "Hủy đơn" button.
```

**Biến thể 5c: CANCELLED + đã hoàn tiền**

```text
Variant for a CANCELLED order "e48a2d06" that was paid then cancelled (one item: "Thảm tập yoga TPE 6 mm", size "—", x1, total 390.000 đ):
- Status tag "CANCELLED".
- Steps: "Tạo đơn" and "Thanh toán" completed, third step "Đã hủy" shown in gray.
- A neutral gray Alert under the title: "Đơn đã hủy. Lý do: Đổi ý".
- "Thanh toán" card: "Trạng thái": Đã hoàn tiền.
- No "Hủy đơn" button.
```

**Biến thể 5d: Payment không phản hồi (Circuit Breaker fallback)**

```text
Variant of the PAID order page where the payment information could not be loaded:
- Header, title, status tag "PAID", steps and the "Sản phẩm" card stay exactly the same.
- Inside the "Thanh toán" card, replace the description list with an amber warning Alert:
  "Không lấy được thông tin thanh toán, đang thử lại..." with a small "Thử lại" link button on the right.
- The rest of the page still works normally; this must look like a contained, non-blocking problem.
```

---

## Prompt 6: Admin — tất cả đơn `/admin/orders`

```text
Using the same style, design the admin page "/admin/orders".
Header: same as the shared header, but the menu has a single item "Quản lý đơn hàng" (active), a small "Admin" badge next to the logo, and the user name is "Admin".
- Title "Quản lý đơn hàng".
- A row of 5 small stat cards: "Tổng" 128, "PENDING" 3, "PAID" 97, "FAILED" 20, "CANCELLED" 8 (number large, label small, colored to match the status tags).
- Filter bar in a card: select "Trạng thái" (value "Tất cả"), text input "User ID" (placeholder "Nhập UUID người dùng"), primary button "Lọc", default button "Xóa lọc".
- Table, columns: "Mã đơn", "User ID" (short UUID in monospace, e.g. "3f1c8a02"), "Ngày tạo", "Số sản phẩm", "Phương thức", "Tổng tiền" (right-aligned), "Trạng thái" (tag).
  6 rows with a mix of all four statuses and realistic totals between 120.000 đ and 3.000.000 đ. Rows show a pointer cursor and hover highlight (clicking a row opens the order detail).
- Pagination at the bottom right: "< 1 2 3 ... 13 >".
No user emails or names in the table (the API only returns user IDs), no charts, no product management, no edit/delete actions.
```

---

## Prompt 7: Không có quyền (403)

```text
Using the same style and the shared header, design a small "access denied" page.
Centered result component: a large "403" with a simple lock icon, title "403", subtitle "Bạn không có quyền truy cập trang này", primary button "Về trang chủ".
```

---

## Xuất kết quả

Lưu vào repo để code M5 nhìn theo:

```text
docs/design/
├── stitch-prompts.md        (file này)
├── DESIGN.md                (nếu Stitch có tùy chọn xuất; nếu không, điền bảng bên dưới)
└── screens/
    ├── 0-style-guide.png
    ├── 1-login.png              1a-login-error.png       1b-login-expired.png
    ├── 2-register.png           2a-register-errors.png
    ├── 3-shop.png               3a-shop-footwear.png     3b-shop-empty-cart.png   3c-shop-503.png
    ├── 4-orders.png             4a-orders-empty.png
    ├── 5-detail-paid.png        5a-detail-pending.png    5b-detail-failed.png
    │   5c-detail-cancelled.png  5d-detail-cb-fallback.png
    ├── 6-admin-orders.png
    └── 7-forbidden.png
```

Code HTML Stitch xuất ra không cần đưa vào repo (chỉ giữ ở máy nếu muốn tham khảo).
Ảnh sản phẩm Stitch sinh ra có thể lưu riêng để làm ảnh thật cho frontend, đặt tên theo `image_url` trong `V3__fitness_catalogue.sql`
(ví dụ `running-shoes.png`, `dumbbell-5kg.png`), sau này nằm ở `frontend/public/img/products/`.

### Token cho Ant Design

Lấy giá trị từ màn hình phong cách chung (Prompt 0) hoặc `DESIGN.md`. Bảng này sẽ thành `frontend/src/theme.ts` (`ConfigProvider theme={{ token }}`).

| Token Ant Design | Ý nghĩa | Giá trị (điền sau khi thiết kế) |
| --- | --- | --- |
| `colorPrimary` | màu nhấn (cam / xanh chanh) | |
| `colorSuccess` | PAID, Thành công | |
| `colorWarning` | Alert fallback | |
| `colorError` | FAILED, lỗi | |
| `colorInfo` | PENDING | |
| `colorBgLayout` | nền trang | |
| `Layout.headerBg` | nền header (gần đen) | |
| `borderRadius` | bo góc | 8 |
| `fontFamily` | font chữ thân | |
| (CSS riêng) | font tiêu đề | |
| `fontSize` | cỡ chữ thân | 14 |
