import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

/**
 * Hàng chip size, chọn một (MASTER.md mục 6 "Chip size"): nhóm radio nên đi được bằng phím mũi tên.
 * Chip 40×40 viền xám; đã chọn: nền gần đen, chữ sáng. Không dùng cam. Wrap xuống dòng, không thu nhỏ.
 */
export function SizePicker({
  sizes,
  value,
  onChange,
  labelId,
  describedBy,
}: {
  sizes: string[]
  value: string | null
  onChange: (size: string) => void
  /** id của nhãn "Size" hiển thị phía trên. */
  labelId: string
  describedBy?: string
}) {
  return (
    <RadioGroupPrimitive.Root
      value={value ?? ''}
      onValueChange={onChange}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      orientation="horizontal"
      className="flex flex-wrap gap-2"
    >
      {sizes.map((s) => (
        <RadioGroupPrimitive.Item
          key={s}
          value={s}
          className={cn(
            'grid h-10 min-w-10 place-items-center rounded-md border border-border-strong bg-card px-2 text-sm font-semibold tabular-nums',
            'transition-[color,background-color,border-color] duration-(--fg-duration-fast) ease-out hover:border-foreground',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            'data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-header-foreground',
          )}
        >
          {s}
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  )
}
