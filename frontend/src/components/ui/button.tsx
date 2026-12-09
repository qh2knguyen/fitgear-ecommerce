import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { LoaderCircle } from "lucide-react"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

/*
 * Theo MASTER.md mục 6: cao 40px (44px dưới 768px), bo 6px, không bóng,
 * focus = outline 2px màu ring cách 2px, nhấn = scale .98, chỉ chuyển màu + transform.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,transform] duration-(--fg-duration-fast) ease-out outline-none select-none touch-manipulation focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 aria-busy:opacity-80 aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground enabled:hover:bg-primary-hover",
        destructive: "bg-destructive text-destructive-foreground enabled:hover:bg-destructive-hover",
        // Hủy đơn ngoài trang: viền + chữ đỏ (6.47:1 trên trắng), nút đỏ đặc để dành cho hộp xác nhận.
        "destructive-outline":
          "border border-danger-text bg-card text-danger-text enabled:hover:bg-status-failed",
        outline:
          "border border-border-strong bg-card font-medium text-foreground enabled:hover:bg-accent",
        secondary: "bg-secondary font-medium text-secondary-foreground enabled:hover:bg-border",
        ghost: "font-medium text-foreground enabled:hover:bg-accent",
        link: "h-auto px-0 font-medium text-price underline-offset-4 enabled:hover:underline",
      },
      size: {
        default: "h-10 px-4 max-md:h-11 has-[>svg]:px-3",
        xs: "h-6 gap-1 px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-11 px-6 has-[>svg]:px-4",
        icon: "size-10 max-md:size-11",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0 max-md:h-auto" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = React.ComponentPropsWithoutRef<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Đang xử lý: icon xoay thay icon trái, khoá nút, giữ nguyên chữ do nơi gọi truyền vào. */
    loading?: boolean
  }

// React 18: cần forwardRef để Radix (asChild, Trigger) gắn được ref vào nút.
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "default", size = "default", asChild = false, loading = false, disabled, children, ...props },
  ref
) {
  if (asChild) {
    return (
      <Slot.Root
        ref={ref}
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </Slot.Root>
    )
  }

  return (
    <button
      ref={ref}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <LoaderCircle className="animate-spin" aria-hidden="true" />
          {/* bỏ icon (component) đi kèm, giữ chữ */}
          {React.Children.toArray(children).filter((c) => !React.isValidElement(c) || typeof c.type === "string")}
        </>
      ) : (
        children
      )}
    </button>
  )
})

export { Button, buttonVariants }
