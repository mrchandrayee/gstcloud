"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { mockNotifications } from "@/lib/mock-data"
import { Notification } from "@/types"
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Key,
  ShieldCheck,
  Building2,
  Trash2,
  Check,
} from "lucide-react"

export default function NotificationsCenterPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)
  const [filterType, setFilterType] = useState("all")

  const filtered = notifications.filter((n) => filterType === "all" || n.type === filterType)

  const handleMarkAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })))
    toast("success", "Marked All Read")
  }

  const handleDelete = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id))
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "api_error":
        return <AlertTriangle className="w-5 h-5 text-red-500" />
      case "gstin_verification":
        return <Building2 className="w-5 h-5 text-blue-500" />
      case "credential_expiry":
        return <Key className="w-5 h-5 text-amber-500" />
      default:
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />
    }
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "Notifications Center" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notifications & Alerts</h1>
            <p className="text-sm text-slate-500 mt-1">
              Real-time audit log of security events, government approvals, and API exceptions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="text-xs font-semibold">
              <Check className="w-3.5 h-3.5 mr-1" /> Mark All as Read
            </Button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 flex-wrap text-xs">
          {[
            { id: "all", label: "All Alerts" },
            { id: "api_error", label: "API Errors" },
            { id: "gstin_verification", label: "GSTIN Approvals" },
            { id: "credential_expiry", label: "Key Expiry" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-full font-semibold border transition-all ${
                filterType === tab.id
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs">No notifications in this view.</div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className={`p-4 flex items-start justify-between gap-4 transition-colors ${
                  item.read ? "bg-white" : "bg-blue-50/30"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-slate-50 border rounded-xl shrink-0 mt-0.5">
                    {getIcon(item.type)}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900 text-xs">{item.title}</p>
                      {!item.read && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.message}</p>
                    <p className="text-[11px] text-slate-400 font-mono pt-1">
                      {new Date(item.createdAt).toISOString().slice(0,16).replace("T"," ")}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-slate-400 hover:text-red-600 p-1 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  )
}
