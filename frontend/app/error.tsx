"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AlertCircle, RotateCcw } from "lucide-react"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto border border-red-100">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Application Error</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          {error.message || "An unexpected error occurred while rendering the page."}
        </p>
        <div className="pt-4 flex justify-center gap-3">
          <Button
            size="sm"
            onClick={() => reset()}
            className="bg-blue-600 text-white font-semibold flex items-center gap-1.5 text-xs"
          >
            <RotateCcw className="w-4 h-4" /> Try Again
          </Button>
        </div>
      </div>
    </div>
  )
}
