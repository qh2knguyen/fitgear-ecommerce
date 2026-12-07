import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert } from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

/* Chỉ giao diện sáng (MASTER.md). Toast không chiếm focus, tự tắt sau 4 giây. */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-center"
      duration={4000}
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-4 text-status-paid-foreground" />,
        info: <Info className="size-4 text-alert-info-foreground" />,
        warning: <TriangleAlert className="size-4 text-alert-warning-foreground" />,
        error: <CircleAlert className="size-4 text-alert-error-foreground" />,
        loading: <LoaderCircle className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
