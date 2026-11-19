"use client"
import { cn } from "@/lib/utils"
import { useRef, useState, KeyboardEvent, ClipboardEvent } from "react"

interface OTPInputProps {
  length?: number
  value?: string
  onChange?: (value: string) => void
  onComplete?: (value: string) => void
  disabled?: boolean
  error?: boolean
  className?: string
}

export function OTPInput({
  length = 6,
  value = "",
  onChange,
  onComplete,
  disabled = false,
  error = false,
  className,
}: OTPInputProps) {
  const [digits, setDigits] = useState<string[]>(
    Array.from({ length }, (_, i) => value[i] || "")
  )
  const refs = useRef<(HTMLInputElement | null)[]>([])

  const update = (newDigits: string[]) => {
    setDigits(newDigits)
    const val = newDigits.join("")
    onChange?.(val)
    if (val.length === length && newDigits.every((d) => d !== "")) onComplete?.(val)
  }

  const handleChange = (index: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1)
    const nd = [...digits]
    nd[index] = digit
    update(nd)
    if (digit && index < length - 1) refs.current[index + 1]?.focus()
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus()
    }
    if (e.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus()
    if (e.key === "ArrowRight" && index < length - 1) refs.current[index + 1]?.focus()
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length)
    const nd = Array.from({ length }, (_, i) => pasted[i] || "")
    update(nd)
    const focusIdx = Math.min(pasted.length, length - 1)
    refs.current[focusIdx]?.focus()
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { if (el) refs.current[i] = el }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[i]}
          disabled={disabled}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={i === 0 ? handlePaste : undefined}
          onFocus={(e) => e.target.select()}
          className={cn(
            "w-11 h-13 text-center text-xl font-semibold border-2 rounded-xl transition-all duration-150",
            "focus:outline-none focus:ring-0",
            digits[i]
              ? error
                ? "border-red-400 bg-red-50 text-red-700"
                : "border-blue-500 bg-blue-50 text-blue-700"
              : error
              ? "border-red-300 bg-white"
              : "border-gray-200 bg-white hover:border-gray-300",
            "focus:border-blue-500 focus:bg-blue-50",
            disabled && "opacity-50 cursor-not-allowed bg-gray-50"
          )}
          style={{ width: "2.75rem", height: "3.25rem" }}
        />
      ))}
    </div>
  )
}
