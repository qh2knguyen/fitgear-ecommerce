# Ghi đè trang: order-detail (`/orders/:id`)

> Đọc [MASTER.md](../MASTER.md) trước. File này chỉ ghi những điểm **khác** MASTER; phần không nhắc tới thì theo MASTER.
> Khung do `search.py --persist --page order-detail` tạo (2026-12-07); script gợi ý bố cục kể chuyện và hiệu ứng 3D nên đã viết lại tay.
> Đây là màn hình chính khi demo Saga và Circuit Breaker.

## Bố cục

- **Container 960px** (MASTER: 1280px): nội dung là một đơn, dòng ngắn dễ đọc hơn.
- Từ trên xuống:
  1. Link quay lại: `ChevronLeft` + "Đơn của tôi" (ADMIN: "Quản lý đơn hàng", về `/admin/orders` giữ bộ lọc cũ).
  2. Dòng tiêu đề: H1 "Đơn" + mã đơn mono 8 ký tự (`title` = UUID đầy đủ); bên phải pill trạng thái đơn. Dưới H1: "Tạo lúc 09/12/2026 10:00 · Thẻ tín dụng" (14px `#52525B`).
  3. Thẻ **Tiến trình** (rộng hết).
  4. ≥ 1024px: lưới 3 cột, thẻ **Sản phẩm** chiếm 2 cột, thẻ **Thanh toán** 1 cột. < 1024px: xếp chồng, Sản phẩm trước.
  5. Hàng hành động cuối trang, căn phải, cách trên 32px: nút destructive **Hủy đơn** (chỉ khi `PENDING` hoặc `PAID`).
- Khoảng giữa các thẻ 24px; padding thẻ 24px (16px dưới 768px) như MASTER.

## Thay đổi theo Prompt 6 (08/12/2026, người dùng chốt qua prompt; ghi đè các mục bên dưới)

- Link quay lại ghi **"Quay lại"**, về đúng danh sách đã mở (giữ `?status=&page=` nhờ `state.from` của link trong bảng); mở thẳng URL thì về `/orders`.
- Tiêu đề **"Đơn hàng 7d9e4a1c"** (ShortId cỡ chữ tiêu đề, có nút sao chép); dòng phụ giữ "Tạo lúc … · Thẻ tín dụng".
- Thẻ Sản phẩm: cột **Size riêng** ("—" khi một cỡ), ảnh nhỏ 40px cạnh tên (tra `imageUrl` qua `GET /products`, thiếu thì ô thay thế),
  cột "Số lượng"; dòng tổng ghi **"Tổng cộng"**.
- Thẻ Thanh toán: **"Trạng thái" là một dòng trong `<dl>`** (không đặt pill ở tiêu đề thẻ). Payment chưa xử lý (đơn PENDING): **Alert xanh**
  "Đang xử lý thanh toán, trang sẽ tự cập nhật…" kèm Phương thức / Trạng thái / Số tiền. Circuit Breaker: Alert vàng một câu
  "Không lấy được thông tin thanh toán, đang thử lại…" + nút **"Thử lại"**.
- FAILED: Alert đỏ trong thẻ Tiến trình "Thanh toán thất bại: {failureReason}" (lý do nguyên văn từ backend).
- Nút **"Hủy đơn" dạng destructive outline** (viền + chữ `--fg-danger-text`, biến thể `destructive-outline` của Button). Hộp thoại:
  tiêu đề **"Hủy đơn này?"**; PAID: "Đơn đã thanh toán sẽ được hoàn tiền."; PENDING: "Đơn … chưa thanh toán sẽ bị hủy, không khôi phục được.";
  vẫn có ô "Lý do (không bắt buộc)"; nút **"Không"** (focus mặc định) · "Hủy đơn" (đỏ đặc, "Đang hủy…"). Lỗi khác 409 hiện Alert đỏ trong hộp, hộp không đóng.
- Tự làm mới mỗi **2 giây** (không phải 2,5 giây) khi đơn PENDING, `payment.available = false`, **hoặc đơn vừa hủy mà Payment còn SUCCESS**
  (chờ Saga hoàn tiền). Trường hợp cuối: bước 3 "Đã hủy" ở trạng thái đang thực hiện, ghi chú "Đang hoàn tiền"; khi thành REFUNDED, vùng status đọc "Đã hoàn tiền cho đơn."
- 403 (đơn của người khác) hiển thị như 404 "Không tìm thấy đơn hàng." để không lộ đơn có tồn tại.

## Thanh tiến trình 3 bước (thành phần riêng)

`<ol aria-label="Tiến trình đơn hàng">`, 3 bước: **Tạo đơn → Thanh toán → Hoàn tất**. Ngang ở ≥ 640px, dọc ở < 640px.

- Mỗi bước: vòng tròn 32px có icon 16px, dưới là nhãn (14px 600) và dòng phụ (12px `#52525B`: thời gian hoặc ghi chú). Bước hiện tại có `aria-current="step"`; mỗi bước có chữ ẩn cho trình đọc màn hình ("đã xong", "đang thực hiện", "chưa tới", "thất bại", "đã hủy").
- Đường nối giữa các bước 2px: đoạn đã qua `--status-paid-foreground`, đoạn chưa tới `--border`.

| Kiểu bước | Vòng tròn | Icon |
| --- | --- | --- |
| đã xong | nền `--status-paid`, viền `--status-paid-foreground` | `Check` |
| đang thực hiện | nền `--status-pending`, viền `--status-pending-foreground` | `LoaderCircle` xoay (tắt khi reduced-motion) |
| thất bại | nền `--status-failed`, viền `--status-failed-foreground` | `X` |
| đã hủy | nền `--status-cancelled`, viền `--status-cancelled-border` | `Ban` |
| chưa tới | nền trắng, viền `--fg-border-strong`, số thứ tự `#52525B` | (số 2, 3) |

| Đơn / thanh toán | Tạo đơn | Thanh toán | Hoàn tất |
| --- | --- | --- | --- |
| `PENDING` | đã xong (createdAt) | đang thực hiện ("Đang chờ xử lý") | chưa tới |
| `PAID` | đã xong | đã xong (processedAt) | đã xong |
| `FAILED` | đã xong | thất bại ("Thanh toán thất bại") | chưa tới |
| `CANCELLED`, chưa thanh toán | đã xong | đã hủy | chưa tới |
| `CANCELLED`, payment `REFUNDED` | đã xong | đã xong | đã hủy ("Đã hoàn tiền") |

Dưới các bước, trong cùng thẻ:
- `FAILED` → Alert error: "Thanh toán thất bại. Lý do: {failureReason}".
- `CANCELLED` có `cancelReason` → dòng 14px `#52525B`: "Lý do hủy: Đổi ý".

## Thẻ Sản phẩm

Bảng: Sản phẩm (tên + "Size 42" 14px `#52525B` dòng dưới; một cỡ thì không có) · Đơn giá · SL · Thành tiền (3 cột số căn phải, `tabular-nums`).
Dòng tổng cuối thẻ, căn phải: "Tổng" + số tiền Barlow Condensed 700 24px. Dưới 640px mỗi dòng thành 2 tầng: tên trên; "1.490.000 đ × 1" trái, thành tiền phải.

## Thẻ Thanh toán

H2 "Thanh toán" + pill trạng thái thanh toán bên phải. Nội dung `<dl>` hai cột (nhãn 14px `#52525B`, giá trị 14px):
Phương thức · Số tiền · Mã thanh toán (mono 8 ký tự) · Thời gian (processedAt).

| Khối `payment` | Hiển thị trong thẻ |
| --- | --- |
| `available: true`, có `status` | pill + `<dl>` như trên; `FAILED` thêm "Lý do: …"; `REFUNDED` thêm dòng "Đã hoàn tiền về Thẻ tín dụng." |
| `available: true`, **không** có `status` (đơn còn `PENDING`) | pill "Đang xử lý" + "Đang chờ dịch vụ thanh toán xử lý." |
| `available: false` (fallback Circuit Breaker) | **Alert warning nằm trong thẻ**, thay cho `<dl>`: tiêu đề "Không lấy được thông tin thanh toán", nội dung "Đang thử lại…"; không có pill. **Phần còn lại của trang hiển thị bình thường** (pill đơn, tiến trình, sản phẩm, nút Hủy) |

Khác MASTER: Alert của Payment **không** đặt ở đầu trang hay dạng toast, mà nằm gọn trong thẻ Thanh toán, để thấy rõ chỉ một service lỗi.

## Hủy đơn

- Nút destructive "Hủy đơn" → shadcn `AlertDialog`:
  - Tiêu đề "Hủy đơn 7d9e4a1c?"
  - `PENDING`: "Đơn chưa thanh toán sẽ bị hủy."; `PAID`: "Đơn đã thanh toán **2.580.000 đ** sẽ được hoàn tiền về Thẻ tín dụng."
  - Ô "Lý do (không bắt buộc)" một dòng, gửi `{ reason }`.
  - Nút: "Giữ đơn" (outline, focus mặc định) · "Hủy đơn" (destructive, loading "Đang hủy…").
- Thành công: đóng hộp thoại, toast "Đã hủy đơn 7d9e4a1c.", dữ liệu trang thay bằng response (không tải lại toàn trang).
- 409 `INVALID_ORDER_STATE`: đóng hộp thoại, toast lỗi `response.message`, refetch đơn.

## Tự làm mới

Refetch mỗi **2,5 giây** khi đơn `PENDING` **hoặc** `payment.available = false`; dừng khi đơn ở trạng thái cuối và có thông tin thanh toán.
Không hiện skeleton khi refetch. Vùng `role="status"` ẩn đọc: "Đơn đã chuyển sang Đã thanh toán." / "Đã lấy lại được thông tin thanh toán."

## Trạng thái trang

| Trạng thái | Hiển thị |
| --- | --- |
| Đang tải lần đầu | Skeleton: dòng tiêu đề + pill, thẻ tiến trình (3 vòng tròn), thẻ sản phẩm (3 dòng), thẻ thanh toán (4 dòng) |
| 404 `ORDER_NOT_FOUND` | Trạng thái rỗng giữa trang: icon `PackageX` + "Không tìm thấy đơn hàng." + nút outline "Về Đơn của tôi" |
| Lỗi khác | Alert error + nút "Thử lại" (thay toàn bộ nội dung dưới link quay lại) |
