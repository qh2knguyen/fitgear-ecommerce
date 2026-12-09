/**
 * Đưa focus về vùng nội dung chính (`<main id="main">`, hoặc `<main>` đầu tiên ở trang đăng nhập/đăng ký).
 * `tabindex="-1"` để focus được bằng script mà không thêm điểm dừng Tab; index.css bỏ khung focus của chính <main>.
 * Trình đọc màn hình đọc từ đầu vùng nội dung, phím Tab tiếp theo đi tới phần tử đầu tiên trong đó.
 */
export function focusMain(): boolean {
  const main = document.getElementById('main') ?? document.querySelector('main')
  if (!main) return false
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
  main.focus({ preventScroll: true })
  return true
}
