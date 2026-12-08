# Ghi đè trang: auth (`/login`, `/register`)

> Đọc [MASTER.md](../MASTER.md) trước. File này chỉ ghi những điểm **khác** MASTER; phần không nhắc tới thì theo MASTER.
> Khung do `search.py --persist --page auth` tạo (2026-12-07); nội dung script chung chung nên đã viết lại tay.

## Bố cục

| Bề rộng | Bố cục |
| --- | --- |
| ≥ 1024px | Chia đôi 50/50, cao `min-h-dvh`. Trái: panel thương hiệu. Phải: nền trang `#F4F4F5`, thẻ form canh giữa cả hai chiều |
| 768–1023px | Trái 40%, phải 60% (panel hẹp lại, form giữ nguyên bề rộng) |
| < 768px | **Bỏ panel trái.** Wordmark nền sáng (`FIT` `#18181B`, `GEAR` `#C2410C`, 36px) phía trên thẻ form, gutter 16px, padding trên 48px |

- **Không có header chung** (header chỉ có sau khi đăng nhập).
- Thẻ form: rộng `min(100%, 400px)`, padding 32px (≥ 768px) / 24px, thẻ trắng viền 1px như MASTER.

## Panel trái (thương hiệu)

- Nền `--header` `#18181B`, padding 48px, nội dung canh dưới-trái.
- Wordmark `FIT` + `GEAR` (`#F97316`), Barlow Condensed 700, 48px, chữ HOA.
- Dưới wordmark một câu duy nhất: **"Trang bị cho mọi buổi tập"**, Barlow Condensed 600, 30px, `#FAFAFA`. Không thêm câu nào khác.
- Hoạ tiết hình học: **SVG inline**, `aria-hidden="true"`, chiếm nửa trên panel:
  lưới đường chéo 45° nét 1px `#27272A` (`--fg-header-hover`), cách 32px, cộng 3 thanh chéo dày 12px song song:
  2 thanh `#3F3F46` (`--fg-header-pattern`), 1 thanh `#F97316` (`--fg-orange`).
  Chỉ màu phẳng, không gradient, không blur, không ảnh người, không ảnh sản phẩm.

## Khác MASTER

| Mục | MASTER | auth |
| --- | --- | --- |
| Tiêu đề trang (H1 trong thẻ) | 30px | 24px (`--fg-text-2xl`), Barlow Condensed 700; dòng phụ 14px `#52525B` ("Chưa có tài khoản? **Đăng ký**") nằm cuối thẻ |
| Nút submit | rộng theo chữ | rộng 100% thẻ, cao 44px ở mọi bề rộng |
| Focus ring trong panel trái | | Panel không có phần tử tương tác |
| Khoảng giữa field | 16px | 16px giữa field, 24px trước nút submit |

## Form

**Đăng nhập:** Email (`type="email"`, `autocomplete="username"`, placeholder `you@example.com`), Mật khẩu (`autocomplete="current-password"`).
**Đăng ký:** Họ tên (`autocomplete="name"`), Email (như trên), Mật khẩu (`autocomplete="new-password"`, helper "Tối thiểu 8 ký tự."), Nhập lại mật khẩu (`autocomplete="new-password"`).

Ô Email dùng `autocomplete="username"` chứ không phải `"email"`: trình quản lý mật khẩu dựa vào cặp `username` + `current-password`/`new-password`
để nhận ra form đăng nhập/đăng ký, điền và lưu tài khoản (WCAG 2.2 "Accessible Authentication"); `type="email"` vẫn giữ bàn phím email trên mobile.

- Ô mật khẩu có nút hiện/ẩn bên phải trong ô: ghost icon 32px, `Eye`/`EyeOff`, `aria-label="Hiện mật khẩu"`/`"Ẩn mật khẩu"`, `aria-pressed`. Cho phép dán.
- Validate khi blur, theo MASTER. Thông báo:
  - "Vui lòng nhập email." · "Email không đúng định dạng, ví dụ: ten@email.com"
  - "Vui lòng nhập mật khẩu." · "Mật khẩu cần tối thiểu 8 ký tự." · "Mật khẩu nhập lại không khớp."
- Lỗi từ API:
  - 401 khi đăng nhập → Alert error **ngay trên nút submit**: "Email hoặc mật khẩu không đúng." (không gắn vào field nào, không xoá ô mật khẩu).
  - 409 khi đăng ký → lỗi ở **field Email**: "Email đã được sử dụng.", focus vào field Email.
  - Lỗi khác / mạng → Alert error trên nút submit với `response.message`.
- Submit lỗi nhiều field → focus field lỗi đầu tiên.

## Trạng thái

| Trạng thái | Hiển thị |
| --- | --- |
| Đang gửi | Nút: icon `LoaderCircle` xoay + "Đang đăng nhập…" / "Đang tạo tài khoản…", khoá nút và các ô |
| Phiên hết hạn (bị đẩy về từ 401 hoặc token hết hạn, `/login?expired=1`) | Alert **warning** (vàng, icon `TriangleAlert`) đầu thẻ: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." Vàng thay vì info vì người dùng bị đăng xuất ngoài ý muốn và cần làm lại một việc |
| Đăng ký thành công | Toast "Tạo tài khoản thành công. Mời bạn đăng nhập." → `/login` với email điền sẵn, focus ô Mật khẩu |
| Đăng nhập thành công | CUSTOMER → `/`, ADMIN → `/admin/orders` (không toast) |

Trang này không có trạng thái tải dữ liệu hay trạng thái rỗng.

## Không làm

"Ghi nhớ đăng nhập", "Quên mật khẩu", đăng nhập Google/Facebook, captcha, ảnh nền, câu chào kiểu "Chào mừng trở lại!".
