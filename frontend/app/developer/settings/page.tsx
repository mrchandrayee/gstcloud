"use client"
import { useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast"

export default function DeveloperSettingsPage() {
  const { success } = useToast()
  const [appName, setAppName] = useState("TechSoft ERP Integration")
  const [desc, setDesc] = useState("ERP software integration for GST invoicing")
  const [website, setWebsite] = useState("https://techsoft.com")
  const [intType, setIntType] = useState("ERP")
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 800))
    setSaving(false)
    success("Settings Saved", "Application settings have been updated.")
  }

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "Settings" }]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Application Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Configure your integration application</p>
      </div>

      <div className="max-w-xl space-y-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">Application Details</h3>
          <Input label="Application Name *" value={appName} onChange={(e) => setAppName(e.target.value)} required />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
          <Input label="Website" type="url" value={website} onChange={(e) => setWebsite(e.target.value)} />
          <Select label="Integration Type" value={intType} onChange={(e) => setIntType(e.target.value)}
            options={[
              { value: "ERP", label: "ERP Software" }, { value: "ASP", label: "ASP" },
              { value: "Billing", label: "Billing Software" }, { value: "Custom", label: "Custom" },
            ]} />
        </div>
        <Button onClick={save} loading={saving}>Save Settings</Button>
      </div>
    </DeveloperLayout>
  )
}
