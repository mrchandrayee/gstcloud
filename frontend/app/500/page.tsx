"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ServerCrash, Home, RotateCcw } from "lucide-react"

export default function ServerErrorPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
        <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-100">
          <ServerCrash className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">500</h1>
        <h2 className="text-lg font-bold text-slate-800">Gateway Server Error</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          An unexpected error occurred while communicating with the upstream Government NIC IRP portal.
        </p>
        <div className="pt-4 flex justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            className="text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" /> Retry
          </Button>
          <Link href="/dashboard">
            <Button size="sm" className="bg-blue-600 text-white font-semibold text-xs">
              <Home className="w-4 h-4 mr-1" /> Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
