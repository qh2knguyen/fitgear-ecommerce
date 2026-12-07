import * as React from "react"
import { cn } from "@/lib/utils"

/* MASTER.md mục 6: cao 40px (44px dưới 768px), viền --input (4.83:1), chữ 16px, lỗi = viền danger-text. */
const Input = React.forwardRef<HTMLInputElement, React.ComponentPropsWithoutRef<"input">>(function Input(
  { className, type, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base text-foreground transition-[border-color,box-shadow] duration-(--fg-duration-fast) ease-out outline-none max-md:h-11",
        "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        "disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted",
        "focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring",
        "aria-invalid:border-danger-text aria-invalid:focus-visible:ring-danger-text",
        className
      )}
      {...props}
    />
  )
})

export { Input }
