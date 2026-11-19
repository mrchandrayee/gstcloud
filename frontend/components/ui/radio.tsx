"use client"

import { forwardRef } from "react"
import { cn } from "@/lib/utils"

interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ className, label, ...props }, ref) => {
    return (
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          ref={ref}
          className={cn(
            "w-4 h-4 border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-2 cursor-pointer",
            className
          )}
          {...props}
        />
        {label && <span className="text-sm text-gray-700">{label}</span>}
      </label>
    )
  }
)

Radio.displayName = "Radio"
