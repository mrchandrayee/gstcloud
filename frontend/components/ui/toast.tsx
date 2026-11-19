"use client"
import { createContext, useContext, useState, useCallback } from "react"
import { X, CheckCircle2, AlertCircle, Info, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"

type ToastType = "success" | "error" | "warning" | "info"

interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
  duration?: number
}

interface ToastCtx {
  toast: (type: ToastType, title: string, message?: string) => void
  success: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
  warning: (title: string, message?: string) => void
  info: (title: string, message?: string) => void
}

const Ctx = createContext<ToastCtx | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const dismiss = (id: string) => setToasts((p) => p.filter((t) => t.id !== id))

  const toast = useCallback((type: ToastType, title: string, message?: string, duration = 4000) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((p) => [...p, { id, type, title, message }])
    setTimeout(() => dismiss(id), duration)
  }, [])

  const ctx: ToastCtx = {
    toast,
    success: (t, m) => toast("success", t, m),
    error: (t, m) => toast("error", t, m),
    warning: (t, m) => toast("warning", t, m),
    info: (t, m) => toast("info", t, m),
  }

  const icons = { success: CheckCircle2, error: XCircle, warning: AlertCircle, info: Info }
  const styles = {
    success: { container: "border-l-green-500 bg-white", icon: "text-green-500", title: "text-gray-900" },
    error:   { container: "border-l-red-500 bg-white",   icon: "text-red-500",   title: "text-gray-900" },
    warning: { container: "border-l-amber-500 bg-white", icon: "text-amber-500", title: "text-gray-900" },
    info:    { container: "border-l-blue-500 bg-white",  icon: "text-blue-500",  title: "text-gray-900" },
  }

  return (
    <Ctx.Provider value={ctx}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-80">
        {toasts.map((t) => {
          const Icon = icons[t.type]
          const s = styles[t.type]
          return (
            <div
              key={t.id}
              className={cn(
                "relative flex items-start gap-3 px-4 py-3.5 rounded-xl border border-l-4 shadow-lg",
                s.container
              )}
            >
              <Icon className={cn("w-5 h-5 shrink-0 mt-0.5", s.icon)} />
              <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-semibold", s.title)}>{t.title}</p>
                {t.message && <p className="text-xs text-gray-500 mt-0.5">{t.message}</p>}
              </div>
              <button onClick={() => dismiss(t.id)} className="shrink-0 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </Ctx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useToast requires ToastProvider")
  return ctx
}
