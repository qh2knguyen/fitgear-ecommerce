# Wireframe 6 màn hình frontend

Shop **FitGear**: đồ gym, fitness, sport (quần áo, giày, dụng cụ tập, phụ kiện). React + Vite + TypeScript, Tailwind CSS + shadcn/ui (thiết kế: [design/ui-ux-pro-max-prompts.md](design/ui-ux-pro-max-prompts.md)). Layout chung sau khi đăng nhập: header có logo, menu theo role, tên user, nút Đăng xuất.

| # | Màn hình | Route | Role |
| --- | --- | --- | --- |
| 1 | Đăng nhập | `/login` | public |
| 2 | Đăng ký | `/register` | public |
| 3 | Sản phẩm (lọc danh mục, chọn size) + giỏ | `/` | CUSTOMER |
| 4 | Đơn của tôi | `/orders` | CUSTOMER |
| 5 | Chi tiết đơn | `/orders/:id` | CUSTOMER (chủ đơn), ADMIN |
| 6 | Admin: tất cả đơn | `/admin/orders` | ADMIN |

Quy tắc chung:

- Chưa đăng nhập vào route cần bảo vệ → chuyển `/login`. Sai role → trang 403 nhỏ, có nút về trang chủ.
- API trả 401 (token hết hạn) → xoá token, chuyển `/login`, báo "Phiên đăng nhập đã hết hạn".
- Lỗi API hiển thị bằng `message.error(response.message)` từ format `{ code, message, timestamp }`.
- Sau đăng nhập: CUSTOMER vào `/`, ADMIN vào `/admin/orders`.

## 1. Đăng nhập `/login`

```
+--------------------------------------------------+
|                     FitGear                      |
|                                                  |
|        +------------------------------+          |
|        |  Đăng nhập                   |          |
|        |                              |          |
|        |  Email                       |          |
|        |  [___________________________]|         |
|        |  Mật khẩu                    |          |
|        |  [___________________________]|         |
|        |                              |          |
|        |  [        Đăng nhập        ] |          |
|        |                              |          |
|        |  Chưa có tài khoản? Đăng ký  |          |
|        +------------------------------+          |
+--------------------------------------------------+
```

- Validate: email đúng định dạng, mật khẩu bắt buộc. Nút có trạng thái loading.
- 401 → "Email hoặc mật khẩu không đúng" dưới form.

## 2. Đăng ký `/register`

```
+--------------------------------------------------+
|        +------------------------------+          |
|        |  Tạo tài khoản               |          |
|        |  Họ tên     [_______________]|          |
|        |  Email      [_______________]|          |
|        |  Mật khẩu   [_______________]|          |
|        |  Nhập lại   [_______________]|          |
|        |                              |          |
|        |  [         Đăng ký         ] |          |
|        |  Đã có tài khoản? Đăng nhập  |          |
|        +------------------------------+          |
+--------------------------------------------------+
```

- Validate: mật khẩu ≥ 8 ký tự, nhập lại phải khớp. 409 → "Email đã được sử dụng" ở field Email.
- Thành công → thông báo, chuyển `/login` với email điền sẵn.

## 3. Sản phẩm + giỏ `/`

```
+----------------------------------------------------------------------+
| [Logo] FitGear  Sản phẩm | Đơn của tôi             alice  [Đăng xuất] |
+----------------------------------------------------------------------+
| [Tất cả] [Quần áo] [Giày] [Dụng cụ tập] [Phụ kiện]  | Giỏ hàng       |
| +-----------+ +-----------+ +-----------+           | Giày chạy bộ   |
| |  [ảnh]    | |  [ảnh]    | |  [ảnh]    |           |  Size 42  x1   |
| | Giày chạy | | Áo thun   | | Tạ tay    |           |    1.490.000   |
| | bộ đệm êm | | tập gym   | | 5 kg      |           | Tạ tay 5 kg x2 |
| | 1.490.000 | |  250.000  | |  450.000  |           |      900.000   |
| | Size [42v]| | Size [M v]| | (một cỡ)  |           |  [-] [+] [xoá] |
| | SL [-1+]  | | SL [-1+]  | | SL [-1+]  |           | -------------- |
| | [Thêm]    | | [Thêm]    | | [Thêm]    |           | Tổng 2.390.000 |
| +-----------+ +-----------+ +-----------+           | Thanh toán:    |
|                                                     | (o) Thẻ tín dụng|
|                                                     | ( ) Ví điện tử |
|                                                     | ( ) Chuyển khoản|
|                                                     | [  Đặt hàng  ] |
+----------------------------------------------------------------------+
```

- Tab danh mục gọi `GET /products?category=...` (Tất cả = không truyền `category`).
- Sản phẩm có `sizes` hiện ô chọn size; chưa chọn size thì nút Thêm bị khoá. Sản phẩm một cỡ không có ô này.
- Giỏ gộp dòng theo cặp (sản phẩm, size): thêm cùng áo size M lần nữa thì tăng số lượng, size L thành dòng mới.
- Nút Đặt hàng bị khoá khi giỏ rỗng. Thành công → chuyển `/orders/:id` (đơn đang `PENDING`).
- 503 `IDENTITY_UNAVAILABLE` → Alert "Hệ thống đang bận, thử lại sau".

## 4. Đơn của tôi `/orders`

```
+----------------------------------------------------------------------+
| [Logo] Sản phẩm | Đơn của tôi                      alice  [Đăng xuất] |
+----------------------------------------------------------------------+
| Đơn của tôi                         Lọc trạng thái: [Tất cả      v]  |
| +------------+------------------+-----------+------------+---------+ |
| | Mã đơn     | Ngày tạo         | Tổng tiền | Trạng thái |         | |
| +------------+------------------+-----------+------------+---------+ |
| | 7d9e…      | 09/12/2026 10:00 | 2.580.000 | [PAID]     | [Xem]   | |
| | 51ab…      | 09/12/2026 09:40 |   490.000 | [PENDING]  | [Xem]   | |
| | 0c3f…      | 08/12/2026 21:10 |   890.000 | [FAILED]   | [Xem]   | |
| +------------+------------------+-----------+------------+---------+ |
|                                                     < 1 2 3 >        |
+----------------------------------------------------------------------+
```

- Tag màu: PENDING xanh dương (có spinner), PAID xanh lá, FAILED đỏ, CANCELLED xám.
- Có đơn `PENDING` thì tự làm mới danh sách mỗi 3 giây.

## 5. Chi tiết đơn `/orders/:id`

```
+----------------------------------------------------------------------+
| [Logo] Sản phẩm | Đơn của tôi                      alice  [Đăng xuất] |
+----------------------------------------------------------------------+
| < Quay lại                                                           |
| Đơn 7d9e…                                   Trạng thái: [PAID]       |
|                                                                      |
| Tiến trình:  (o) Tạo đơn ---- (o) Thanh toán ---- (o) Hoàn tất        |
|                                                                      |
| +---------------------+---------+----+-----------+                   |
| | Sản phẩm            | Đơn giá | SL | Thành tiền|                   |
| | Giày chạy bộ (42)   |1.490.000|  1 | 1.490.000 |                   |
| | Tạ tay 5 kg         |  450.000|  2 |   900.000 |                   |
| +---------------------+---------+----+-----------+                   |
|                                    Tổng: 2.390.000 đ                 |
|                                                                      |
| Thanh toán                                                           |
|   Phương thức: Thẻ tín dụng   Trạng thái: SUCCESS                    |
|   Mã thanh toán: c4d5…        Lúc: 09/12/2026 10:00:03               |
|                                                                      |
|   +--------------------------------------------------------------+  |
|   | (!) Không lấy được thông tin thanh toán, đang thử lại...       |  |  <- khi payment.available = false
|   +--------------------------------------------------------------+  |
|                                                                      |
|                                           [ Hủy đơn ]                |
+----------------------------------------------------------------------+
```

- Đơn `PENDING` → tự làm mới mỗi 2–3 giây, dừng khi sang trạng thái cuối.
- Nút Hủy đơn chỉ hiện khi `PENDING` hoặc `PAID`, có hộp xác nhận (Popconfirm). Đơn `PAID` ghi rõ "sẽ được hoàn tiền".
- `FAILED` → hiện `failureReason`. `CANCELLED` + payment `REFUNDED` → "Đã hoàn tiền".
- Fallback Circuit Breaker (`payment.available = false`) → Alert vàng như trên, phần còn lại vẫn hiển thị bình thường.

## 6. Admin: tất cả đơn `/admin/orders`

```
+----------------------------------------------------------------------+
| [Logo] Quản lý đơn hàng                           admin  [Đăng xuất] |
+----------------------------------------------------------------------+
| Tổng: 128   PENDING: 3   PAID: 97   FAILED: 20   CANCELLED: 8        |
|                                                                      |
| Trạng thái [Tất cả v]   User ID [__________]   [Lọc]                 |
| +--------+-------------------+------------------+---------+--------+ |
| | Mã đơn | User ID           | Ngày tạo         | Tổng    | TT     | |
| +--------+-------------------+------------------+---------+--------+ |
| | 7d9e…  | 3f1c…             | 09/12/2026 10:00 |2.580.000| PAID   | |
| | 51ab…  | 9a0b…             | 09/12/2026 09:40 |  490.000| PENDING| |
| +--------+-------------------+------------------+---------+--------+ |
|   bấm 1 dòng → /orders/:id (có nút Hủy)              < 1 2 3 ... >   |
+----------------------------------------------------------------------+
```

- Route chặn bằng role `ROLE_ADMIN` lấy từ JWT. Dòng thống kê trên cùng là tuỳ chọn (tính từ trang hiện tại hoặc bỏ nếu thiếu thời gian).
