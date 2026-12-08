# Ghi đè trang: admin-orders (`/admin/orders`)

> Đọc [MASTER.md](../MASTER.md) trước. File này chỉ ghi những điểm **khác** MASTER; phần không nhắc tới thì theo MASTER.
> Khung do `search.py --persist --page admin-orders` tạo (2026-12-07); script gợi ý bố cục landing (hero, bảng so sánh, pricing, dòng xen màu vàng) nên đã viết lại tay.

## Bố cục

- Header chung, menu ADMIN chỉ có một mục "Quản lý đơn hàng" (đang chọn). Container 1280px như MASTER.
- Từ trên xuống: H1 "Quản lý đơn hàng" → hàng 5 thẻ thống kê → thẻ trắng chứa thanh lọc + bảng → phân trang.
- Chỉ `ROLE_ADMIN` (từ JWT); sai role → trang 403 chung.

## 5 thẻ thống kê (thành phần riêng)

Tổng · Đang xử lý · Đã thanh toán · Thất bại · Đã hủy.

- Lưới: 5 cột ≥ 1024px; 3 cột 768–1023px; 2 cột < 768px (thẻ "Tổng" chiếm cả hàng đầu).
- Mỗi thẻ: thẻ trắng viền 1px, padding 16px (MASTER: 24px), cao ~88px.
  Dòng 1: icon trạng thái 16px màu `--status-*-foreground` (Tổng: `ClipboardList` `#52525B`) + nhãn 12px HOA `#52525B`.
  Dòng 2: con số Barlow Condensed 700 30px `tabular-nums`, màu `#18181B` (không tô màu con số).
- Thẻ là `<button aria-pressed>`: bấm để lọc bảng theo trạng thái đó (bấm "Tổng" = bỏ lọc). Thẻ đang lọc: viền 2px `#18181B`.
- **Nguồn số liệu:** API không có endpoint thống kê, nên gọi 5 lần `GET /admin/orders?size=1` (không lọc và lần lượt `status=PENDING|PAID|FAILED|CANCELLED`) và lấy `totalElements`. Số liệu là của **toàn hệ thống**, không phụ thuộc trang hay bộ lọc userId.
- Đang tải: skeleton ở chỗ con số (40×28px). Lỗi: con số thành "—" và `title="Không tải được"`.

## Thanh lọc (trong thẻ, trên bảng)

Một hàng (wrap xuống dòng dưới 768px), canh đáy:
Select "Trạng thái" (đổi là lọc ngay) · Input "User ID" (mono, rộng 320px, placeholder "UUID người mua") · nút outline **Lọc** · nút ghost "Xoá lọc" (chỉ hiện khi đang có lọc).

- User ID: Enter hoặc nút Lọc mới áp dụng. Validate định dạng UUID trước khi gọi API; sai → lỗi dưới ô: "User ID phải là UUID đầy đủ, ví dụ 3f1c9a0b-…".
- Lọc đồng bộ URL (`?status=&userId=&page=`); về từ trang chi tiết vẫn giữ.
- Khác MASTER: trang này **không có nút cam** (không có hành động tạo mới); "Lọc" là outline.

## Bảng (khác MASTER)

| Mục | MASTER | admin-orders |
| --- | --- | --- |
| Cao dòng | 44px | **40px** |
| Hover | `#FAFAFA` | **`#F4F4F5` cả dòng** + `cursor: pointer` (cả dòng bấm được nên hover phải thấy rõ) |
| Bấm | | Bấm vào bất kỳ chỗ nào của dòng → `/orders/:id` |
| Dưới 768px | cuộn ngang | giữ cuộn ngang (7 cột, admin dùng desktop là chính); cột Mã đơn `sticky left-0` nền trắng |

Cột: Mã đơn (mono 8) · User ID (mono 8, `title` = UUID đầy đủ) · Ngày tạo · Số món (phải) · Thanh toán (Thẻ tín dụng / Ví điện tử / Chuyển khoản) · Tổng tiền (phải) · Trạng thái (pill) · cột cuối `ChevronRight` 16px `#71717A` (`aria-hidden`).

Bàn phím: ô Mã đơn chứa `<a href="/orders/:id">` thật (Tab tới được, focus ring hiện trên cả dòng bằng `:focus-within`); `onClick` của dòng chỉ là tiện ích cho chuột.

## Phân trang và tự làm mới

- Phân trang giống [orders.md](orders.md) ("Trang 1/13 · 128 đơn"), 10 đơn mỗi trang.
- Có đơn `PENDING` trong trang → refetch bảng và 5 thẻ thống kê mỗi 3 giây, không skeleton, như orders.

## Trạng thái

| Trạng thái | Hiển thị |
| --- | --- |
| Đang tải | 5 thẻ thống kê skeleton + 10 dòng skeleton 40px trong bảng |
| Rỗng do lọc | Trong bảng: icon `SearchX` + "Không có đơn nào khớp bộ lọc." + nút outline "Xoá lọc" |
| Rỗng hoàn toàn | Icon `Package` + "Chưa có đơn nào trong hệ thống." (không có nút) |
| Lỗi | Alert error trong thẻ bảng + nút "Thử lại"; thẻ thống kê vẫn hiện nếu tải được |

## Lệch so với file này khi dựng (Prompt 7, 08/12/2026)

Theo câu chữ của Prompt 7 trong [ui-ux-pro-max-prompts.md](../../../ui-ux-pro-max-prompts.md):

| Mục | File này | Đã dựng |
| --- | --- | --- |
| Placeholder ô User ID | "UUID người mua" | **"Nhập UUID người dùng"** |
| Nút "Xóa lọc" | chỉ hiện khi đang lọc | **luôn hiện** (ghost), khoá khi không có bộ lọc nào và ô User ID trống; thanh lọc không nhảy bố cục |
| Tên cột | Số món · Thanh toán | **Số sản phẩm · Phương thức** (giống bảng /orders) |
| Thẻ thống kê | chỉ icon có màu | icon nằm trong ô vuông 24px mang **màu trạng thái** (nền/viền/chữ như pill); con số vẫn màu chữ chính. Nhãn tiếng Việt HOA + **mã API mono** (`PENDING`, `PAID`…) ở góc phải dưới, ẩn dưới 640px |
| Lỗi User ID | "… ví dụ 3f1c9a0b-…" | "User ID phải là UUID đầy đủ (36 ký tự), ví dụ 3f1c9a0b-…" |
| Ô Mã đơn | mono 8 ký tự | là link thật, không có nút sao chép; ô **User ID** dùng `ShortId` có nút sao chép (để dán vào ô lọc) |

Nguồn số liệu thẻ thống kê: Prompt 7 gợi ý "tính từ trang hiện tại" khi không có API thống kê; đã **giữ cách của file này**
(5 lần `GET /admin/orders?size=1`, lấy `totalElements`) vì đếm trên 10 đơn của trang hiện tại cho số sai khi có nhiều trang.
Ghi chú nằm ở `fetchAdminStats` (`frontend/src/features/admin/api.ts`).

## Trang 403 / 404 (dùng chung)

- Nội dung căn giữa vùng dưới header (đã đăng nhập) hoặc cả màn hình (chưa đăng nhập: chỉ wordmark, không header).
- Ô 64px viền `--fg-border-strong` chứa icon 32px `#71717A` (403: `Lock`, 404: `FileQuestionMark`) → mã lỗi Barlow Condensed 700 60px
  → H1 ("Bạn không có quyền truy cập trang này" / "Không tìm thấy trang") → một câu phụ → nút primary "Về trang chủ" (icon `House`).
- "Về trang chủ" theo role: ADMIN → `/admin/orders`, khách → `/`, chưa đăng nhập → `/`.
- 403 hiện tại chỗ (URL giữ nguyên) khi JWT không có `ROLE_ADMIN` hoặc `/admin/orders` trả 403; 404 là route `*`.
