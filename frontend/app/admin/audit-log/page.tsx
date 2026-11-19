"use client"
import { useState, useMemo } from "react"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MOCK_ADMIN_AUDIT } from "@/lib/mock/admin"
import { Search, Download, Shield, Activity } from "lucide-react"

const severityCfg = {
  info: { label: "Info", variant: "info" as const, color: "text-blue-500" },
  warning: { label: "Warning", variant: "warning" as const, color: "text-amber-500" },
  critical: { label: "Critical", variant: "error" as const, color: "text-red-500" },
}

export default function AuditLogPage() {
  const [search, setSearch] = useState("")
  const [severityFilter, setSeverityFilter] = useState("")

  const filtered = useMemo(() => {
    return MOCK_ADMIN_AUDIT.filter((a) => {
      if (severityFilter && a.severity !== severityFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return a.actor.toLowerCase().includes(q) || a.action.toLowerCase().includes(q) || a.target.toLowerCase().includes(q)
      }
      return true
    })
  }, [search, severityFilter])

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Audit Log" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Audit Log</h1>
          <p className="text-sm text-gray-500 mt-0.5">Every admin action on the platform</p>
        </div>
        <Button variant="outline" size="sm"><Download className="w-4 h-4" />Export Log</Button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {(["info", "warning", "critical"] as const).map((sev) => (
          <div key={sev} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${severityCfg[sev].color}`}>{MOCK_ADMIN_AUDIT.filter((a) => a.severity === sev).length}</p>
            <p className="text-xs text-gray-500 mt-0.5">{severityCfg[sev].label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search actor, action, target…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}
            options={[{ value: "", label: "All Severities" }, { value: "info", label: "Info" }, { value: "warning", label: "Warning" }, { value: "critical", label: "Critical" }]} />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="divide-y divide-gray-50">
          {filtered.map((entry) => {
            const cfg = severityCfg[entry.severity]
            return (
              <div key={entry.id} className="flex items-start gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className={`w-8 h-8 ${cfg.variant === "info" ? "bg-blue-50" : cfg.variant === "warning" ? "bg-amber-50" : "bg-red-50"} rounded-lg flex items-center justify-center shrink-0`}>
                  <Activity className={`w-4 h-4 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-900">{entry.actor}</p>
                    <Badge variant={cfg.variant}>{cfg.label}</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5"><span className="font-medium">{entry.action}</span> — {entry.target}</p>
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
    </AdminLayout>
  )
}
