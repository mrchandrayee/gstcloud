"use client"
import { cn } from "@/lib/utils"
import { Copy, Check } from "lucide-react"
import { useState } from "react"

interface CopyButtonProps {
  text: string
  className?: string
  size?: "sm" | "md"
  label?: string
}

export function CopyButton({ text, className, size = "sm", label }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <button
      onClick={copy}
      title="Copy to clipboard"
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-lg transition-all duration-150",
        copied
          ? "text-green-600 bg-green-50 border border-green-200"
          : "text-gray-500 bg-gray-100 hover:bg-gray-200 border border-transparent",
        size === "sm" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm",
        className
      )}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {label && <span>{copied ? "Copied!" : label}</span>}
      {!label && <span>{copied ? "Copied" : "Copy"}</span>}
    </button>
  )
}
