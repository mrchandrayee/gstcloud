import { cn } from "@/lib/utils"
import { InputHTMLAttributes, forwardRef, ReactNode } from "react"

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  iconLeft?: ReactNode
  iconRight?: ReactNode
  inputSize?: "sm" | "md" | "lg"
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, hint, iconLeft, iconRight, inputSize = "md", required, ...props }, ref) => {
    const heights = { sm: "h-8 text-sm", md: "h-10 text-sm", lg: "h-11 text-base" }
    const pads = {
      sm: iconLeft ? "pl-8" : "pl-3",
      md: iconLeft ? "pl-10" : "pl-3",
      lg: iconLeft ? "pl-11" : "pl-4",
    }

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {iconLeft && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              {iconLeft}
            </div>
          )}
          <input
            type={type}
            ref={ref}
            required={required}
            className={cn(
              "w-full rounded-lg border bg-white px-3 transition-all duration-150",
              "placeholder:text-gray-400 text-gray-900",
              "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-50",
              error
                ? "border-red-400 focus:ring-red-500"
                : "border-gray-200 hover:border-gray-300",
              heights[inputSize],
              pads[inputSize],
              iconRight ? (inputSize === "sm" ? "pr-8" : "pr-10") : (inputSize === "lg" ? "pr-4" : "pr-3"),
              className
            )}
            {...props}
          />
          {iconRight && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              {iconRight}
            </div>
          )}
        </div>
        {error && <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">{error}</p>}
        {hint && !error && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>}
      </div>
    )
  }
)
Input.displayName = "Input"
export { Input }
