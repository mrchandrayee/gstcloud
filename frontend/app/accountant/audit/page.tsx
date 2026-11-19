"use client"
import { useState, useMemo } from "react"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { MOCK_AUDIT } from "@/lib/mock/accountant"
import { Search, Download, Shield, Activity } from "lucide-react"

const actionColors: Record<string, "success" | "error" | "warning" | "info" | "default"> = {
  "Generated IRN": "success",
  "Cancelled IRN": "error",
  "Viewed Client": "default",
  "Added Client": "info",
  "Generated E-Way Bill": "success",
  "Generated Report": "info",
  "Revoked Access": "error",
  "Submitted Production App": "warning",
}

export default function AuditPage() {
  const [search, setSearch] = useState("")
  const [actionFilter, setActionFilter] = useState("")

  const filtered = useMemo(() => {
    return MOCK_AUDIT.filter((a) => {
      if (actionFilter && a.action !== actionFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return a.actor.toLowerCase().includes(q) ||
          a.action.toLowerCase().includes(q) ||
          a.target.toLowerCase().includes(q) ||
          (a.clientName?.toLowerCase().includes(q) ?? false)
      }
      return true
    })
  }, [search, actionFilter])

  const uniqueActions = Array.from(new Set(MOCK_AUDIT.map((a) => a.action)))

  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard", href: "/accountant/dashboard" }, { label: "Audit Log" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Activity & Audit Log</h1>
          <p className="text-sm text-gray-500 mt-0.5">Every action taken in your firm&apos;s workspace</p>
        </div>
        <Button variant="outline" size="sm"><Download className="w-4 h-4" />Export Log</Button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search actor, action, target, client…" value={search}
              onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}
            options={[{ value: "", label: "All Actions" }, ...uniqueActions.map((a) => ({ value: a, label: a }))]} />
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="divide-y divide-gray-50">
          {filtered.map((entry) => {
            const color = actionColors[entry.action] ?? "default"
            return (
              <div key={entry.id} className="flex items-start gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                  <Activity className="w-4 h-4 text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-900">{entry.actor}</p>
                    <Badge variant={color}>{entry.action}</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5">
                    <span className="font-medium">{entry.target}</span>
                    {entry.clientName && <span className="text-gray-400"> · {entry.clientName}</span>}
                  </p>
                  {entry.details && <p className="text-xs text-gray-400 mt-0.5">{entry.details}</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-gray-500">{entry.timestamp.slice(0, 16).replace("T", " ")}</p>
                  <p className="text-xs font-mono text-gray-400 mt-0.5">{entry.ip}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </AccountantLayout>
  )
}
