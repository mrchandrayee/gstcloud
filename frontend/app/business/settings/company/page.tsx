"use client"
import { useState } from "react"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { useToast } from "@/components/ui/toast"
import { MOCK_COMPANY } from "@/lib/mock/business"
import { CompanyProfile } from "@/types/business"
import { Building2, Upload } from "lucide-react"

const INDIAN_STATES = [
  { value: "27", label: "Maharashtra" }, { value: "29", label: "Karnataka" },
  { value: "07", label: "Delhi" }, { value: "24", label: "Gujarat" },
  { value: "33", label: "Tamil Nadu" }, { value: "09", label: "Uttar Pradesh" },
  { value: "19", label: "West Bengal" }, { value: "36", label: "Telangana" },
]

export default function CompanyProfilePage() {
  const { success } = useToast()
  const [form, setForm] = useState<CompanyProfile>({ ...MOCK_COMPANY })
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  const update = (k: keyof CompanyProfile, v: string) => {
    setForm((p) => ({ ...p, [k]: v }))
    setDirty(true)
  }

  const handleSave = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 800))
    setSaving(false)
    setDirty(false)
    success("Profile Updated", "Company details have been saved.")
  }

  return (
    <BusinessLayout breadcrumbs={[
      { label: "Dashboard", href: "/business/dashboard" },
      { label: "Settings", href: "/business/settings" },
      { label: "Company Profile" },
    ]}>
      <PageHeader
        title="Company Profile"
        subtitle="Your company's legal and contact information"
        actions={
          <Button onClick={handleSave} loading={saving} disabled={!dirty}>
            Save Changes
          </Button>
        }
      />

      <div className="max-w-2xl space-y-6">
        {/* Logo */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Company Logo</h3>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-50 rounded-xl flex items-center justify-center">
              <Building2 className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <Button variant="outline" size="sm">
                <Upload className="w-4 h-4" />
                Upload Logo
              </Button>
              <p className="text-xs text-gray-400 mt-1.5">PNG, JPG up to 2MB · Recommended 200×200px</p>
            </div>
          </div>
        </div>

        {/* Legal details */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">Legal Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Legal Name *" value={form.legalName} onChange={(e) => update("legalName", e.target.value)} required />
            <Input label="Trade Name" value={form.tradeName} onChange={(e) => update("tradeName", e.target.value)} />
            <Input label="PAN *" value={form.pan} onChange={(e) => update("pan", e.target.value.toUpperCase())} placeholder="AABCU9603R" required />
            <Input label="CIN (optional)" value={form.cin ?? ""} onChange={(e) => update("cin", e.target.value)} placeholder="U72200MH2020PTC123456" />
            <Input label="Primary GSTIN" value={form.gstin} onChange={(e) => update("gstin", e.target.value.toUpperCase())} />
            <Input label="GST Registration Date" type="date" value={form.registrationDate} onChange={(e) => update("registrationDate", e.target.value)} />
            <Select label="Business Type" value={form.businessType}
              onChange={(e) => update("businessType", e.target.value)}
              options={[
                { value: "Private Limited", label: "Private Limited" },
                { value: "LLP", label: "Limited Liability Partnership" },
                { value: "Sole Proprietorship", label: "Sole Proprietorship" },
                { value: "Partnership", label: "Partnership" },
                { value: "Public Limited", label: "Public Limited" },
              ]} />
            <Select label="Industry" value={form.industry}
              onChange={(e) => update("industry", e.target.value)}
              options={[
                { value: "Technology", label: "Technology" },
                { value: "Manufacturing", label: "Manufacturing" },
                { value: "Retail", label: "Retail / Trading" },
                { value: "Services", label: "Services" },
                { value: "Healthcare", label: "Healthcare" },
                { value: "Other", label: "Other" },
              ]} />
          </div>
        </div>

        {/* Address */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">Registered Address</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input label="Address Line *" value={form.address} onChange={(e) => update("address", e.target.value)} required />
            </div>
            <Input label="City *" value={form.city} onChange={(e) => update("city", e.target.value)} required />
            <Select label="State *" value={form.stateCode}
              onChange={(e) => {
                const s = INDIAN_STATES.find((st) => st.value === e.target.value)
                update("stateCode", e.target.value)
                update("state", s?.label ?? "")
              }}
              options={[{ value: "", label: "Select state" }, ...INDIAN_STATES]} />
            <Input label="Pincode *" value={form.pincode} onChange={(e) => update("pincode", e.target.value)} required />
          </div>
        </div>

        {/* Contact */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">Contact Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Email *" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
            <Input label="Mobile *" type="tel" value={form.mobile} onChange={(e) => update("mobile", e.target.value)} required />
            <div className="sm:col-span-2">
              <Input label="Website" type="url" value={form.website ?? ""} onChange={(e) => update("website", e.target.value)} placeholder="https://yourcompany.com" />
            </div>
          </div>
        </div>

        {dirty && (
          <Alert variant="warning">You have unsaved changes.</Alert>
        )}

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => { setForm({ ...MOCK_COMPANY }); setDirty(false) }} disabled={!dirty}>
            Discard Changes
          </Button>
          <Button onClick={handleSave} loading={saving} disabled={!dirty}>
            Save Changes
          </Button>
        </div>
      </div>
    </BusinessLayout>
  )
}
