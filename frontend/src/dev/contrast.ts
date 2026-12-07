/** Tính tỉ lệ tương phản WCAG 2.x từ giá trị màu CSS thực tế (đọc qua getComputedStyle). */

function toRgb(color: string): [number, number, number] {
  const probe = document.createElement('span')
  probe.style.color = color
  document.body.appendChild(probe)
  const rgb = getComputedStyle(probe).color
  probe.remove()
  const [r, g, b] = (rgb.match(/[\d.]+/g) ?? ['0', '0', '0']).map(Number)
  return [r, g, b]
}

function luminance(color: string) {
  const [r, g, b] = toRgb(color).map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function contrastRatio(fgVar: string, bgVar: string): number {
  const [hi, lo] = [luminance(cssVar(fgVar)), luminance(cssVar(bgVar))].sort((a, b) => b - a)
  return (hi + 0.05) / (lo + 0.05)
}

export function hexOf(varName: string): string {
  return `#${toRgb(cssVar(varName))
    .map((n) => Math.round(n).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`
}
