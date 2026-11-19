"use client"
import { useState } from "react"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/feedback/alert"
import { useToast } from "@/components/ui/toast"
import { Settings, Save } from "lucide-react"

export default function AdminSettingsPage() {
  const { success } = useToast()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    platformName: "IAPFSAI GST Cloud",
    supportEmail: "support@iapfsai.com",
    billingEmail: "billing@iapfsai.com",
    docsUrl: "https://docs.iapfsai.com",
    apiSandboxUrl: "https://api.sandbox.iapfsai.com",
    apiProductionUrl: "https://api.iapfsai.com",
    maintenanceMode: false,
    signupEnabled: true,
    newTenantDefaultPlan: "free",
  })

  const save = async () => {
    setSaving(true); await new Promise((r) => setTimeout(r, 800)); setSaving(false)
    success("Settings Saved", "Platform configuration updated. (Simulated)")
  }

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Platform Settings" }]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Platform Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Configure platform-wide options</p>
      </div>
      <div className="max-w-2xl space-y-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">General Configuration</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Platform Name" value={form.platformName} onChange={(e) => setForm({ ...form, platformName: e.target.value })} />
            <Input label="Support Email" value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} />
            <Input label="Billing Email" value={form.billingEmail} onChange={(e) => setForm({ ...form, billingEmail: e.target.value })} />
            <Input label="Documentation URL" value={form.docsUrl} onChange={(e) => setForm({ ...form, docsUrl: e.target.value })} />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">API Endpoints</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Sandbox URL" value={form.apiSandboxUrl} onChange={(e) => setForm({ ...form, apiSandboxUrl: e.target.value })} />
            <Input label="Production URL" value={form.apiProductionUrl} onChange={(e) => setForm({ ...form, apiProductionUrl: e.target.value })} />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">Feature Flags</h3>
          <label className="flex items-center justify-between"><span className="text-sm text-gray-700">Enable New Signups</span><input type="checkbox" checked={form.signupEnabled} onChange={(e) => setForm({ ...form, signupEnabled: e.target.checked })} className="rounded border-gray-300 text-blue-600" /></label>
          <label className="flex items-center justify-between"><span className="text-sm text-gray-700">Maintenance Mode</span><input type="checkbox" checked={form.maintenanceMode} onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })} className="rounded border-gray-300 text-blue-600" /></label>
          {form.maintenanceMode && <Alert variant="warning">Maintenance mode is ON. All users will see the maintenance page.</Alert>}
        </div>
        <Button onClick={save} loading={saving}><Save className="w-4 h-4" />Save Platform Settings</Button>
      </div>
    </AdminLayout>
  )
}
