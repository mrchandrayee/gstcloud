"use client"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Modal } from "@/components/ui/modal"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast"
import { MOCK_PARTNERS, Partner } from "@/lib/mock/admin"
import { formatCurrency, getInitials } from "@/lib/utils"
import { Plus, Handshake, Globe, Palette, Check, X, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const typeCfg = {
  reseller: { label: "Reseller", variant: "info" as const },
  white_label: { label: "White-Label", variant: "purple" as const },
}
const statusCfg = {
  active: { label: "Active", variant: "success" as const },
  pending: { label: "Pending", variant: "warning" as const },
  suspended: { label: "Suspended", variant: "error" as const },
}

export default function PartnersPage() {
  const { success } = useToast()
  const [addOpen, setAddOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [type, setType] = useState("reseller")

  const handleAdd = async () => {
    setAdding(true); await new Promise((r) => setTimeout(r, 800))
    setAdding(false); setAddOpen(false); setName(""); setEmail("")
    success("Partner Created", `${name} added as ${type === "reseller" ? "Reseller" : "White-Label"} partner. (Simulated)`)
  }

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Partners" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Partners & White-Label</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage reseller and white-label partnerships</p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}><Plus className="w-4 h-4" />Add Partner</Button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-4"><p className="text-xs text-gray-500">Total Partners</p><p className="text-2xl font-bold text-gray-900 mt-1">{MOCK_PARTNERS.length}</p></div>
        <div className="bg-white border border-gray-200 rounded-xl p-4"><p className="text-xs text-gray-500">Sub-Tenants</p><p className="text-2xl font-bold text-blue-600 mt-1">{MOCK_PARTNERS.reduce((s, p) => s + p.subTenants, 0)}</p></div>
        <div className="bg-white border border-gray-200 rounded-xl p-4"><p className="text-xs text-gray-500">Commission/mo</p><p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(MOCK_PARTNERS.reduce((s, p) => s + p.commissionThisMonth, 0))}</p></div>
      </div>

      <div className="space-y-3">
        {MOCK_PARTNERS.map((p) => {
          const tc = typeCfg[p.type]; const sc = statusCfg[p.status]
          return (
            <Link key={p.id} href={`/admin/partners/${p.id}`}
              className="block bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-purple-50 rounded-xl flex items-center justify-center shrink-0">
                    <Handshake className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900">{p.name}</p>
                      <Badge variant={tc.variant}>{tc.label}</Badge>
                      <Badge variant={sc.variant} dot>{sc.label}</Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{p.contactName} · {p.contactEmail}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs">
                      <span>{p.subTenants} sub-tenants</span>
                      <span className="text-gray-300">·</span>
                      <span>MRR: {formatCurrency(p.mrr)}</span>
                      <span className="text-gray-300">·</span>
                      <span>Commission: {p.commissionRate}% ({formatCurrency(p.commissionThisMonth)}/mo)</span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex gap-1 mb-1 justify-end">
                    {p.branding.logo && <Badge variant="success" className="text-xs">Logo</Badge>}
                    {p.branding.colors && <Badge variant="info" className="text-xs">Colors</Badge>}
                    {p.branding.domain && <Badge variant="purple" className="text-xs">Domain</Badge>}
                  </div>
                  {p.customDomain && <p className="text-xs font-mono text-gray-500">{p.customDomain}</p>}
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Partner" size="sm"
        footer={<><Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button><Button size="sm" onClick={handleAdd} loading={adding} disabled={!name || !email}>Add Partner</Button></>}>
        <div className="space-y-4">
          <Input label="Partner Name *" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Contact Email *" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Select label="Partner Type" value={type} onChange={(e) => setType(e.target.value)}
            options={[{ value: "reseller", label: "Reseller — earns commission on sub-tenants" }, { value: "white_label", label: "White-Label — custom branding and domain" }]} />
        </div>
      </Modal>
    </AdminLayout>
  )
}
