"use client"

import { useAppStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { TestTube, Globe } from "lucide-react"

export function EnvironmentIndicator() {
  const { environment, setEnvironment } = useAppStore()

  return (
    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
      <button
        onClick={() => setEnvironment("sandbox")}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
          environment === "sandbox"
            ? "bg-yellow-500 text-white shadow-sm"
            : "text-gray-600 hover:text-gray-900"
        )}
      >
        <TestTube className="w-4 h-4" />
        Sandbox
      </button>
      <button
        onClick={() => setEnvironment("production")}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
          environment === "production"
            ? "bg-green-600 text-white shadow-sm"
            : "text-gray-600 hover:text-gray-900"
        )}
      >
        <Globe className="w-4 h-4" />
        Production
      </button>
    </div>
  )
}
