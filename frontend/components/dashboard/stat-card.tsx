import { Card } from "../ui/card"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import React from "react"

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  subtitle?: string
  icon?: LucideIcon | React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
  change?: number
  changeType?: "positive" | "negative"
  className?: string
}

export function StatCard({
  title,
  value,
  description,
  subtitle,
  icon,
  trend,
  change,
  changeType = "positive",
  className,
}: StatCardProps) {
  const isPositive = change !== undefined ? change >= 0 : trend?.isPositive ?? true
  const changeVal = change !== undefined ? Math.abs(change) : trend?.value

  return (
    <Card className={cn("p-5 border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow", className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">{title}</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 tracking-tight">{value}</p>

          {subtitle && <p className="mt-1 text-xs text-slate-500 truncate">{subtitle}</p>}

          {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}

          {changeVal !== undefined && (
            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <span
                className={cn(
                  "font-semibold px-1.5 py-0.5 rounded text-[11px]",
                  isPositive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                )}
              >
                {isPositive ? "+" : "-"}{changeVal}%
              </span>
              <span className="text-slate-400 text-[11px]">vs last week</span>
            </div>
          )}
        </div>

        {icon && (
          <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl shrink-0 ml-2">
            {React.isValidElement(icon) ? (
              icon
            ) : typeof icon === "function" ? (
              React.createElement(icon as LucideIcon, { className: "w-5 h-5 text-blue-600" })
            ) : null}
          </div>
        )}
      </div>
    </Card>
  )
}
