"use client"
import { cn } from "@/lib/utils"
import { createContext, useContext, useState } from "react"

interface TabsCtx { active: string; set: (v: string) => void }
const Ctx = createContext<TabsCtx | null>(null)
const useTabsCtx = () => { const c = useContext(Ctx); if (!c) throw new Error("Tab outside Tabs"); return c }

export function Tabs({
  defaultValue,
  value,
  onChange,
  children,
  className,
}: {
  defaultValue?: string
  value?: string
  onChange?: (v: string) => void
  children: React.ReactNode
  className?: string
}) {
  const [internal, setInternal] = useState(defaultValue ?? "")
  const active = value ?? internal
  const set = (v: string) => { setInternal(v); onChange?.(v) }
  return <Ctx.Provider value={{ active, set }}><div className={className}>{children}</div></Ctx.Provider>
}

export function TabsList({
  children,
  className,
  variant = "pills",
}: {
  children: React.ReactNode
  className?: string
  variant?: "pills" | "underline" | "solid"
}) {
  const base: Record<string, string> = {
    pills: "inline-flex items-center gap-1 p-1 bg-gray-100 rounded-lg",
    underline: "flex items-center gap-0 border-b border-gray-200",
    solid: "inline-flex items-center gap-0 border border-gray-200 rounded-lg overflow-hidden",
  }
  return <div className={cn(base[variant], className)}>{children}</div>
}

export function TabsTrigger({
  value,
  children,
  className,
  variant = "pills",
}: {
  value: string
  children: React.ReactNode
  className?: string
  variant?: "pills" | "underline" | "solid"
}) {
  const { active, set } = useTabsCtx()
  const isActive = active === value

  const styles: Record<string, { base: string; active: string; inactive: string }> = {
    pills: {
      base: "px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-150",
      active: "bg-white text-gray-900 shadow-sm",
      inactive: "text-gray-600 hover:text-gray-900 hover:bg-white/50",
    },
    underline: {
      base: "px-4 py-2.5 text-sm font-medium border-b-2 transition-all duration-150 -mb-px",
      active: "border-blue-600 text-blue-600",
      inactive: "border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300",
    },
    solid: {
      base: "px-4 py-2 text-sm font-medium transition-all duration-150",
      active: "bg-[#2563EB] text-white",
      inactive: "bg-white text-gray-600 hover:bg-gray-50",
    },
  }

  const s = styles[variant]
  return (
    <button
      onClick={() => set(value)}
      className={cn(s.base, isActive ? s.active : s.inactive, className)}
    >
      {children}
    </button>
  )
}

export function TabsContent({
  value,
  children,
  className,
}: {
  value: string
  children: React.ReactNode
  className?: string
}) {
  const { active } = useTabsCtx()
  if (active !== value) return null
  return <div className={className}>{children}</div>
}
