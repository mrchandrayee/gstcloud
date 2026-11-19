import { cn } from "@/lib/utils"
import { X, Info, CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react"
import { useState } from "react"

type AlertVariant = "info" | "success" | "warning" | "error"

interface AlertProps {
  variant?: AlertVariant
  title?: string
  children: React.ReactNode
  dismissible?: boolean
  className?: string
  icon?: boolean
}

const cfg: Record<AlertVariant, { bg: string; border: string; icon: string; title: string; body: string; Icon: React.ElementType }> = {
  info:    { bg: "bg-blue-50",   border: "border-blue-200",  icon: "text-blue-500",  title: "text-blue-900",  body: "text-blue-700",  Icon: Info },
  success: { bg: "bg-green-50",  border: "border-green-200", icon: "text-green-500", title: "text-green-900", body: "text-green-700", Icon: CheckCircle2 },
  warning: { bg: "bg-amber-50",  border: "border-amber-200", icon: "text-amber-500", title: "text-amber-900", body: "text-amber-700", Icon: AlertTriangle },
  error:   { bg: "bg-red-50",    border: "border-red-200",   icon: "text-red-500",   title: "text-red-900",   body: "text-red-700",   Icon: AlertCircle },
}

export function Alert({ variant = "info", title, children, dismissible = false, className, icon = true }: AlertProps) {
  const [visible, setVisible] = useState(true)
  const c = cfg[variant]
  if (!visible) return null

  return (
    <div className={cn("flex gap-3 p-4 rounded-xl border", c.bg, c.border, className)} role="alert">
      {icon && <c.Icon className={cn("w-5 h-5 shrink-0 mt-0.5", c.icon)} />}
      <div className="flex-1 min-w-0">
        {title && <p className={cn("text-sm font-semibold mb-0.5", c.title)}>{title}</p>}
        <div className={cn("text-sm", c.body)}>{children}</div>
      </div>
      {dismissible && (
        <button onClick={() => setVisible(false)} className={cn("shrink-0 mt-0.5 hover:opacity-70", c.icon)}>
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}
