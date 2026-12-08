# Ghi đè trang: orders (`/orders`)

> Đọc [MASTER.md](../MASTER.md) trước. File này chỉ ghi những điểm **khác** MASTER; phần không nhắc tới thì theo MASTER.
> Khung do `search.py --persist --page orders` tạo (2026-12-07); script gợi ý bố cục landing (hero, bảng so sánh, pricing) nên đã viết lại tay.

## Bố cục

Header chung, mục "Đơn của tôi" đang chọn. Container 1280px như MASTER.

- Dòng tiêu đề: H1 "Đơn của tôi" bên trái; bên phải Select "Trạng thái" (Tất cả / Đang xử lý / Đã thanh toán / Thất bại / Đã hủy), đổi là lọc ngay (không có nút Lọc).
- Dưới: một thẻ trắng chứa bảng, rồi thanh phân trang.
- Bộ lọc và trang đồng bộ URL: `/orders?status=PAID&page=2` (hiển thị trang bắt đầu từ 1, API `page` bắt đầu từ 0).

## Bảng (khác MASTER: dày hơn)

| Mục | MASTER | orders |
| --- | --- | --- |
| Cao dòng | 44px | **40px** (padding dọc 8px) |
| Hover dòng | `#FAFAFA` | giữ `#FAFAFA`; dòng **không** bấm được cả dòng, chỉ link "Xem" |

Cột: Mã đơn (mono, 8 ký tự) · Ngày tạo (`09/12/2026 10:00`) · Số món (`itemCount`, căn phải) · Tổng tiền (căn phải, `tabular-nums`) · Trạng thái (pill) · cột thao tác: link dạng nút outline nhỏ "Xem" (`<a>`, `aria-label="Xem đơn 7d9e4a1c"`).

**Dưới 768px** (khác MASTER, vốn dùng cuộn ngang): bảng đổi thành danh sách thẻ. Mỗi đơn là một `<a>` cao ≥ 64px:
dòng 1 mã đơn mono + pill trạng thái bên phải; dòng 2 ngày tạo (14px `#52525B`) + tổng tiền bên phải (Barlow Condensed 600 18px). Kẻ dưới giữa các đơn.
Lý do: chỉ 5 cột, dạng danh sách đọc nhanh hơn cuộn ngang ở 375px (ux: "Use horizontal scroll or card layout").

### Thay đổi theo Prompt 5 (08/12/2026, người dùng chốt qua prompt; ghi đè bảng trên)

- **Cả dòng bấm được** (`cursor-pointer`, hover `#FAFAFA`). Bàn phím: link "Xem" cuối dòng là điểm dừng Tab duy nhất của dòng
  (dòng sáng lên khi link được focus); dòng không có `tabindex` để không thành hai điểm dừng. Ctrl/⌘/Shift + bấm hoặc chuột giữa mở tab mới;
  bấm nút sao chép mã hoặc đang bôi đen chữ thì không điều hướng.
- Thêm cột **"Phương thức"**; cột "Số món" đổi tên **"Số sản phẩm"**. Thứ tự: Mã đơn · Ngày tạo · Số sản phẩm · Phương thức · Tổng tiền · Trạng thái · Xem.
- Cao dòng 40px giữ nguyên, nhưng padding dọc ô là **4px** (nút "Xem" cao 32px; padding 8px làm dòng thành 48px).
- Select "Trạng thái" có label thật bên trái; mỗi mục là nhãn tiếng Việt + mã API (mono, xám): "Đã thanh toán `PAID`".
- Rỗng, không lọc: "Bạn chưa có đơn hàng nào" + mô tả "Chọn sản phẩm và đặt hàng, đơn sẽ hiện ở đây." + nút primary **"Mua sắm ngay"** (→ `/`).
- Thẻ mobile có thêm dòng 3 "3 sản phẩm · Thẻ tín dụng" (tổng tiền nằm giữa dòng 2–3) và chevron bên phải; không có nút sao chép (không đặt nút trong link).

## Phân trang

shadcn `Pagination`, dưới thẻ bảng: trái "Trang 1/3 · 23 đơn" (14px `#52525B`), phải nút Trước / số trang / Sau (32px, trang hiện tại nền `#18181B` chữ `#FAFAFA`, `aria-current="page"`).
`totalPages ≤ 1` thì ẩn cụm nút, vẫn giữ dòng "23 đơn". Đổi trang cuộn về đầu bảng.

## Tự làm mới

Trang hiện tại có ít nhất một đơn `PENDING` → refetch mỗi 3 giây; hết `PENDING` thì dừng.
- **Không** hiện lại skeleton khi refetch; giữ dữ liệu cũ, chỉ đổi pill.
- Cạnh Select hiện chữ nhỏ "Tự cập nhật mỗi 3 giây" (12px `#52525B`) khi đang polling.
- Một vùng `role="status"` ẩn đọc câu đầy đủ khi đơn đổi trạng thái: "Đơn 51ab03f2 đã chuyển sang Đã thanh toán."

## Trạng thái

| Trạng thái | Hiển thị |
| --- | --- |
| Đang tải | Trong thẻ: 5 dòng skeleton cao 40px, độ rộng khớp từng cột; thanh phân trang skeleton |
| Rỗng, không lọc | Icon `Package` + "Bạn chưa có đơn nào." + nút primary "Xem sản phẩm" (→ `/`) |
| Rỗng, có lọc | Icon `Package` + "Không có đơn nào ở trạng thái Thất bại." + nút outline "Xem tất cả đơn" (xoá lọc) |
| Lỗi | Alert error trong thẻ: `response.message` + nút outline "Thử lại" |
| Polling lỗi một lần | Không báo; lỗi 3 lần liên tiếp → Alert warning nhỏ trên bảng "Không cập nhật được trạng thái, đang thử lại." |
