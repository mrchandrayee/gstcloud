"use client"
import { cn } from "@/lib/utils"
import { forwardRef, InputHTMLAttributes, useState } from "react"
import { Eye, EyeOff } from "lucide-react"

export interface PasswordInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  showStrength?: boolean
}

function getStrength(pwd: string): { score: number; label: string; color: string } {
  if (!pwd) return { score: 0, label: "", color: "" }
  let score = 0
  if (pwd.length >= 8) score++
  if (pwd.length >= 12) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-red-500" }
  if (score <= 2) return { score: 2, label: "Fair", color: "bg-amber-500" }
  if (score <= 3) return { score: 3, label: "Good", color: "bg-yellow-400" }
  if (score <= 4) return { score: 4, label: "Strong", color: "bg-green-500" }
  return { score: 5, label: "Very Strong", color: "bg-green-600" }
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, label, error, hint, showStrength = false, value, onChange, ...props }, ref) => {
    const [show, setShow] = useState(false)
    const str = showStrength ? getStrength(String(value ?? "")) : null

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            type={show ? "text" : "password"}
            value={value}
            onChange={onChange}
            className={cn(
              "w-full h-10 rounded-lg border bg-white px-3 pr-10 text-sm transition-all",
              "placeholder:text-gray-400 text-gray-900",
              "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
              "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50",
              error ? "border-red-400" : "border-gray-200 hover:border-gray-300",
              className
            )}
            {...props}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            tabIndex={-1}
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {showStrength && str && str.score > 0 && (
          <div className="mt-2 space-y-1.5">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-all duration-300",
                    i < str.score ? str.color : "bg-gray-200"
                  )}
                />
              ))}
            </div>
            <p className="text-xs text-gray-500">
              Password strength: <span className="font-medium text-gray-700">{str.label}</span>
            </p>
          </div>
        )}
        {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
        {hint && !error && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>}
      </div>
    )
  }
)
PasswordInput.displayName = "PasswordInput"
