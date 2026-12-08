# Ghi đè trang: shop (`/`)

> Đọc [MASTER.md](../MASTER.md) trước. File này chỉ ghi những điểm **khác** MASTER; phần không nhắc tới thì theo MASTER.
> Khung do `search.py --persist --page shop` tạo (2026-12-07); script gợi ý hiệu ứng 3D/AR không hợp, đã viết lại tay.

## Bố cục

Header chung (MASTER mục 6), mục "Sản phẩm" đang chọn. Dưới header: cột sản phẩm + cột giỏ hàng.

| Bề rộng | Lưới sản phẩm | Giỏ hàng |
| --- | --- | --- |
| ≥ 1280px | 4 cột | Cột phải sticky, ~28% (`minmax(320px, 28%)`) |
| 1024–1279px | 3 cột | Cột phải sticky, ~28% |
| 768–1023px | 2 cột | Nút nổi mở `Sheet` từ cạnh phải |
| < 768px | 1 cột | Nút nổi mở `Sheet` (rộng 100%) |

- **Container rộng 1440px** (MASTER: 1280px) để 4 cột vẫn còn ~240px mỗi thẻ khi có cột giỏ.
- Khoảng cách lưới 16px (MASTER: 24px giữa nhóm), khoảng cột sản phẩm–giỏ 24px.
- Cột sản phẩm: H1 "Sản phẩm" + số lượng ("12 sản phẩm", 14px `#52525B`) trên cùng một dòng, rồi hàng tab danh mục, rồi lưới.

## Tab danh mục

Tất cả · Quần áo · Giày · Dụng cụ tập · Phụ kiện → `GET /products?category=` (`APPAREL`, `FOOTWEAR`, `EQUIPMENT`, `ACCESSORIES`; Tất cả = không truyền).
Kiểu tab như MASTER. Tab đang chọn đồng bộ lên URL (`/?category=FOOTWEAR`) để quay lại vẫn giữ.
Đổi tab: chỉ thay lưới (skeleton trong lưới), tab và giỏ không nhấp nháy.

## Thẻ sản phẩm (khác MASTER)

| Mục | MASTER | shop |
| --- | --- | --- |
| Nút "Thêm vào giỏ" | primary (cam) | **outline**, rộng 100%. Trang có 12 thẻ; 12 nút cam làm cam mất ý nghĩa. Nút cam duy nhất của trang là **Đặt hàng** |
| Chiều cao | theo nội dung | Mọi thẻ trong hàng cao bằng nhau; nút Thêm vào giỏ dính đáy thẻ (`mt-auto`) |
| Sản phẩm một cỡ (`sizes: []`) | | Thay hàng chip bằng chữ "Một cỡ" 14px `#52525B`, giữ chỗ cao bằng 1 hàng chip để thẻ thẳng hàng |
| Ảnh chưa có | ô thay thế | Icon lucide theo danh mục: Quần áo `Shirt`, Giày `Footprints`, Dụng cụ tập `Dumbbell`, Phụ kiện `Package`; 40px `#71717A`. Ảnh thật `loading="lazy"` |

- Thứ tự trong thẻ: ảnh 1:1 → nhãn danh mục → tên → mô tả 1 dòng → giá → chip size (wrap, không thu nhỏ) → bộ đếm số lượng (1–10 mỗi lần thêm; một dòng giỏ cộng dồn tối đa 99, giới hạn `quantity` của API) → nút.
- Chưa chọn size: nút khoá, helper "Chọn size để thêm vào giỏ." (nối `aria-describedby`).
- Bấm Thêm: toast "Đã thêm Giày chạy bộ đệm êm (size 42) × 1 vào giỏ." (`aria-live="polite"`, không chuyển focus); số lượng trong thẻ về 1, size giữ nguyên.

## Giỏ hàng

Cùng một nội dung cho cột phải và Sheet:

- Tiêu đề H2 "Giỏ hàng" + số món ("3 món").
- Mỗi dòng (gộp theo cặp sản phẩm + size): tên (14px 600, wrap tối đa 2 dòng), "Size 42" hoặc không có gì nếu một cỡ, bộ đếm nhỏ (nút 32px), thành tiền căn phải `tabular-nums`, nút ghost `Trash2` `aria-label="Xoá Giày chạy bộ đệm êm size 42 khỏi giỏ"`. Kẻ dưới mỗi dòng `#E4E4E7`.
- Chân giỏ (dính đáy cột, không cuộn theo danh sách): Tổng (Barlow Condensed 700, 24px, căn phải) → nhóm radio "Phương thức thanh toán" (Thẻ tín dụng / Ví điện tử / Chuyển khoản; mặc định Thẻ tín dụng) → nút primary **Đặt hàng** rộng 100%, cao 44px.
- Cột phải: `position: sticky; top: 64px + 24px`, `max-height: calc(100dvh - 112px)`; chỉ danh sách dòng cuộn bên trong.
- Giỏ lưu `localStorage` (sống qua F5), xoá sau khi đặt hàng thành công.

**Nút nổi (< 1024px):** `position: fixed`, cách phải và đáy 16px, cao 56px, bo 8px, nền `#18181B`, chữ `#FAFAFA`:
icon `ShoppingCart` + "Giỏ hàng · 3" + tổng tiền. Không dùng cam (cam để dành cho Đặt hàng). `aria-label="Mở giỏ hàng, 3 món, 2.390.000 đ"`.
Nội dung trang thêm `padding-bottom: 88px` để nút không che thẻ cuối. Giỏ rỗng vẫn hiện nút (chữ "Giỏ hàng · 0").

**Sheet:** từ cạnh phải, rộng `min(100%, 400px)`, có nút đóng `X` (`aria-label="Đóng giỏ hàng"`), Esc đóng, trả focus về nút nổi.

## Trạng thái

| Trạng thái | Hiển thị |
| --- | --- |
| Đang tải sản phẩm | 8 thẻ skeleton đúng khung thẻ (ảnh vuông, 3 dòng chữ, hàng chip, nút) |
| Danh mục rỗng | Trong lưới: icon `Package` + "Chưa có sản phẩm trong danh mục này." + nút outline "Xem tất cả" |
| Lỗi tải | Alert error trong cột sản phẩm: `response.message` + nút "Thử lại"; giỏ vẫn dùng được |
| Giỏ rỗng | Icon `ShoppingCart` 32px + "Giỏ hàng trống." + "Chọn size và bấm Thêm vào giỏ." Nút Đặt hàng khoá |
| Đang đặt hàng | Nút "Đang đặt hàng…" + spinner; khoá bộ đếm, nút xoá, radio |
| Đặt hàng thành công | Xoá giỏ, chuyển `/orders/:id` (trang chi tiết hiện đơn `PENDING`) |
| 503 `IDENTITY_UNAVAILABLE` (và 5xx khác) | Alert **error** (đỏ) **trong chân giỏ, trên nút Đặt hàng**: tiêu đề "Chưa đặt được hàng", nội dung "Hệ thống đang bận, vui lòng thử lại sau." Giữ nguyên giỏ. Đỏ thay vì vàng (MASTER 2.4) vì thao tác đã thất bại, đơn chưa được tạo; vàng dành cho trang vẫn hiển thị được nhưng thiếu một phần (payment `available: false`). Chốt theo Prompt 4 (08/12) |
| 400 (sai size, …) | Alert error trong chân giỏ với `response.message` |

## Không làm

Ô tìm kiếm, sắp xếp, lọc theo giá, banner/hero, "sản phẩm nổi bật", đánh giá sao, tồn kho, giá gạch/giảm giá, mã giảm giá, phí ship, địa chỉ giao hàng.
