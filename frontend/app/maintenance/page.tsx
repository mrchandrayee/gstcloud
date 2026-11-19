"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Wrench, Clock, ShieldCheck } from "lucide-react"

export default function MaintenancePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto border border-blue-100">
          <Wrench className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Scheduled GSTN Maintenance</h1>
        <p className="text-xs text-slate-500 leading-relaxed">
          The Government National Informatics Centre (NIC) e-invoice portal is currently undergoing routine statutory database maintenance.
        </p>
        <div className="p-3 bg-slate-50 border rounded-xl text-xs text-slate-700 font-mono">
          Expected Window: Sunday, 02:00 AM – 06:00 AM IST
        </div>
        <div className="pt-2">
          <Link href="/dashboard">
            <Button size="sm" className="bg-blue-600 text-white font-semibold text-xs">
              Check Gateway Status
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
