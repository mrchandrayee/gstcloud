"use client"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Modal } from "@/components/ui/modal"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast"
import { MOCK_API_PROVIDERS, ApiProvider } from "@/lib/mock/admin"
import { Plus, Settings2, Network, Copy } from "lucide-react"
import { useState } from "react"

export default function ApiConfigPage() {
  const { success } = useToast()
  const [addOpen, setAddOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [toggleTarget, setToggleTarget] = useState<ApiProvider | null>(null)

  const handleToggle = (p: ApiProvider) => {
    success("Provider Updated", `${p.name} ${p.status === "active" ? "deactivated" : "activated"}. (Simulated)`)
  }

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "API Configuration" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">API Configuration</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage GSP, ASP and IRP provider connections</p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}><Plus className="w-4 h-4" />Add Provider</Button>
      </div>

      <div className="space-y-3">
        {MOCK_API_PROVIDERS.map((p) => (
          <div key={p.id} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                  <Network className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900">{p.name}</p>
                    <Badge variant={p.type === "GSP" ? "info" : p.type === "ASP" ? "success" : "warning"}>{p.type}</Badge>
                    <Badge variant={p.status === "active" ? "success" : "default"} dot>{p.status}</Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <code className="text-xs font-mono text-gray-500">{p.endpoint}</code>
                    <button onClick={() => navigator.clipboard.writeText(p.endpoint)} className="text-gray-400 hover:text-gray-600"><Copy className="w-3 h-3" /></button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{p.tenantsUsing} tenant(s) using this provider · Configured {p.configuredAt}</p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => handleToggle(p)}>
                {p.status === "active" ? "Deactivate" : "Activate"}
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 bg-amber-50 border border-amber-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-amber-900 mb-2">Rate Limit Configuration</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[["Global Rate Limit", "1000/min"], ["Burst Limit", "200/min"], ["Monthly Cap", "10,000/tenant"], ["Webhook Timeout", "5s"]].map(([k, v]) => (
            <div key={k} className="p-3 bg-white rounded-lg"><p className="text-xs text-gray-500">{k}</p><p className="text-sm font-bold text-gray-900 mt-0.5">{v}</p></div>
          ))}
        </div>
        <Button size="sm" variant="outline" className="mt-3" onClick={() => success("Saved", "Rate limits updated. (Simulated)")}>Edit Rate Limits</Button>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add API Provider" size="sm"
        footer={<><Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button><Button size="sm" onClick={() => { setAddOpen(false); success("Provider Added", "New API provider configured. (Simulated)") }}>Add Provider</Button></>}>
        <div className="space-y-4">
          <Input label="Provider Name *" placeholder="IRIS Business Services" />
          <Select label="Type" options={[{ value: "GSP", label: "GSP" }, { value: "ASP", label: "ASP" }, { value: "IRP", label: "IRP" }]} />
          <Input label="Endpoint URL *" type="url" placeholder="https://api.provider.com/v1" />
        </div>
      </Modal>
    </AdminLayout>
  )
}
