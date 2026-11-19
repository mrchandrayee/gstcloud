"use client"
import { useState } from "react"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { useToast } from "@/components/ui/toast"

const STATES = [
  { value: "27", label: "Maharashtra" }, { value: "29", label: "Karnataka" },
  { value: "07", label: "Delhi" }, { value: "24", label: "Gujarat" },
]

export default function FirmProfilePage() {
  const { success } = useToast()
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [form, setForm] = useState({
    firmName: "Sharma & Associates",
    legalName: "Sharma & Associates (CA Firm)",
    caMembership: "ICAI/123456",
    state: "27", city: "Mumbai", address: "12 Nariman Point",
    pincode: "400021", email: "contact@sharma-associates.com",
    mobile: "9876543210", website: "https://sharma-associates.com",
  })

  const update = (k: string, v: string) => { setForm((p) => ({ ...p, [k]: v })); setDirty(true) }

  const save = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 800))
    setSaving(false); setDirty(false)
    success("Firm Profile Saved", "Your firm details have been updated.")
  }

  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard", href: "/accountant/dashboard" }, { label: "Settings", href: "/accountant/settings" }, { label: "Firm Profile" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Firm Profile</h1>
          <p className="text-sm text-gray-500 mt-0.5">Your CA practice details</p>
        </div>
        <Button onClick={save} loading={saving} disabled={!dirty}>Save Changes</Button>
      </div>
      <div className="max-w-2xl space-y-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">Firm Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Firm Name *" value={form.firmName} onChange={(e) => update("firmName", e.target.value)} required />
            <Input label="Legal Name" value={form.legalName} onChange={(e) => update("legalName", e.target.value)} />
            <Input label="CA Membership No." value={form.caMembership} onChange={(e) => update("caMembership", e.target.value)} hint="ICAI registration number" />
            <Select label="State" value={form.state} onChange={(e) => update("state", e.target.value)} options={STATES} />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">Address</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><Input label="Address" value={form.address} onChange={(e) => update("address", e.target.value)} /></div>
            <Input label="City" value={form.city} onChange={(e) => update("city", e.target.value)} />
            <Input label="Pincode" value={form.pincode} onChange={(e) => update("pincode", e.target.value)} />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">Contact</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
            <Input label="Mobile" value={form.mobile} onChange={(e) => update("mobile", e.target.value)} />
            <div className="col-span-2"><Input label="Website" value={form.website} onChange={(e) => update("website", e.target.value)} /></div>
          </div>
        </div>
        {dirty && <Alert variant="warning">You have unsaved changes.</Alert>}
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDirty(false)} disabled={!dirty}>Discard</Button>
          <Button onClick={save} loading={saving} disabled={!dirty}>Save Changes</Button>
        </div>
      </div>
    </AccountantLayout>
  )
}
