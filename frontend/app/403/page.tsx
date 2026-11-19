"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ShieldAlert, Home, ArrowLeft } from "lucide-react"

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto border border-red-100">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">403</h1>
        <h2 className="text-lg font-bold text-slate-800">Access Forbidden</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          You do not have administrative permissions to view this resource, or your static IP address has not been approved for Production access.
        </p>
        <div className="pt-4 flex justify-center gap-3">
          <Link href="/dashboard">
            <Button size="sm" className="bg-blue-600 text-white font-semibold flex items-center gap-1.5 text-xs">
              <Home className="w-4 h-4" /> Return to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
