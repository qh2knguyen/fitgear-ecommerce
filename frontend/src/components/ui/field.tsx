import * as React from "react"
import { CircleAlert } from "lucide-react"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

/*
 * Theo API Field của shadcn/ui (Field, FieldLabel, FieldDescription, FieldError, FieldGroup), rút gọn
 * và chỉnh theo MASTER.md mục 6 "Input": label 14px 500 phía trên, helper 14px chữ phụ,
 * lỗi 14px danger-text có icon CircleAlert 16px, role="alert". Lỗi thay chỗ helper.
 */

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-group" className={cn("grid gap-4", className)} {...props} />
}

function Field({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="group" data-slot="field" className={cn("grid gap-2", className)} {...props} />
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return <Label data-slot="field-label" className={cn("leading-5", className)} {...props} />
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="field-description" className={cn("text-sm text-muted-foreground", className)} {...props} />
}

/** Nhận `errors` dạng của react-hook-form (`[fieldState.error]`); không có lỗi thì không render gì. */
function FieldError({
  className,
  errors,
  children,
  ...props
}: React.ComponentProps<"p"> & { errors?: ({ message?: string } | undefined)[] }) {
  const message = children ?? errors?.find((e) => e?.message)?.message
  if (!message) return null
  return (
    <p
      role="alert"
      data-slot="field-error"
      className={cn("flex items-start gap-1 text-sm text-danger-text", className)}
      {...props}
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  )
}

export { Field, FieldDescription, FieldError, FieldGroup, FieldLabel }
