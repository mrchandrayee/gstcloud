import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface EmptyStateProps {
  icon?: LucideIcon
  illustration?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  size?: "sm" | "md" | "lg"
  className?: string
}

export function EmptyState({
  icon: Icon,
  illustration,
  title,
  description,
  action,
  size = "md",
  className,
}: EmptyStateProps) {
  const sizes = {
    sm: { wrap: "py-8", iconBox: "w-10 h-10", icon: "w-5 h-5", title: "text-sm", desc: "text-xs" },
    md: { wrap: "py-12", iconBox: "w-14 h-14", icon: "w-7 h-7", title: "text-base", desc: "text-sm" },
    lg: { wrap: "py-16", iconBox: "w-16 h-16", icon: "w-8 h-8", title: "text-lg", desc: "text-sm" },
  }
  const s = sizes[size]

  return (
    <div className={cn("flex flex-col items-center justify-center text-center", s.wrap, className)}>
      {illustration ?? (
        Icon && (
          <div className={cn("rounded-2xl bg-gray-100 flex items-center justify-center mb-4", s.iconBox)}>
            <Icon className={cn("text-gray-400", s.icon)} />
          </div>
        )
      )}
      <h3 className={cn("font-semibold text-gray-900 mb-1", s.title)}>{title}</h3>
      {description && <p className={cn("text-gray-500 max-w-xs mb-5", s.desc)}>{description}</p>}
      {action}
    </div>
  )
}
