const moneyFormatter = new Intl.NumberFormat('vi-VN')

/** `1490000` → `1.490.000 đ` (khoảng trắng không ngắt dòng trước "đ"). */
export function formatMoney(amount: number): string {
  return `${moneyFormatter.format(amount)} đ`
}

/** `1234` → `1.234`. */
export function formatCount(n: number): string {
  return moneyFormatter.format(n)
}

const pad = (n: number) => String(n).padStart(2, '0')

/** ISO-8601 → `09/12/2026 10:00` theo giờ máy. */
export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 8 ký tự đầu của UUID. */
export function shortId(id: string): string {
  return id.slice(0, 8)
}
