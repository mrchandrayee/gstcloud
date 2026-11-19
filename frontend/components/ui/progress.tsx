import { cn } from "@/lib/utils"

interface ProgressBarProps {
  value: number
  max?: number
  size?: "xs" | "sm" | "md"
  color?: "blue" | "green" | "amber" | "red" | "navy"
  showLabel?: boolean
  label?: string
  className?: string
}

export function ProgressBar({
  value,
  max = 100,
  size = "sm",
  color = "blue",
  showLabel = false,
  label,
  className,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))

  const heights = { xs: "h-1", sm: "h-2", md: "h-3" }
  const colors = {
    blue: "bg-blue-600",
    green: "bg-green-500",
    amber: "bg-amber-500",
    red: "bg-red-500",
    navy: "bg-[#1E3A5F]",
  }

  return (
    <div className={cn("w-full", className)}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between mb-1.5 text-xs text-gray-600">
          {label && <span>{label}</span>}
          {showLabel && <span>{Math.round(pct)}%</span>}
        </div>
      )}
      <div className={cn("w-full bg-gray-100 rounded-full overflow-hidden", heights[size])}>
        <div
          className={cn("h-full rounded-full transition-all duration-500 ease-out", colors[color])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

interface StepProgressProps {
  steps: { label: string; description?: string }[]
  current: number
  className?: string
}

export function StepProgress({ steps, current, className }: StepProgressProps) {
  return (
    <div className={cn("flex items-start gap-0", className)}>
      {steps.map((step, i) => {
        const done = i < current
        const active = i === current
        const upcoming = i > current
        return (
          <div key={i} className="flex items-start flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all",
                  done && "bg-blue-600 border-blue-600 text-white",
                  active && "bg-white border-blue-600 text-blue-600",
                  upcoming && "bg-white border-gray-200 text-gray-400"
                )}
              >
                {done ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <div className="mt-2 text-center w-20">
                <p className={cn("text-xs font-medium", active ? "text-gray-900" : "text-gray-500")}>
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-xs text-gray-400 mt-0.5">{step.description}</p>
                )}
              </div>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-0.5 mt-4 mx-2 transition-all",
                  done ? "bg-blue-600" : "bg-gray-200"
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
