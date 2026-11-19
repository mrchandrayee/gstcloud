"use client"
import { useParams, useRouter } from "next/navigation"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert } from "@/components/feedback/alert"
import { useToast } from "@/components/ui/toast"
import { MOCK_PARTNERS } from "@/lib/mock/admin"
import { formatCurrency } from "@/lib/utils"
import { ArrowLeft, Handshake, Globe, Palette, Check, X, Building2 } from "lucide-react"

export default function PartnerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { success } = useToast()
  const partner = MOCK_PARTNERS.find((p) => p.id === id)

  if (!partner) return (<AdminLayout><div className="text-center py-16"><p className="text-gray-500">Partner not found.</p><Button variant="outline" size="sm" className="mt-4" onClick={() => router.push("/admin/partners")}>Back</Button></div></AdminLayout>)

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Partners", href: "/admin/partners" }, { label: partner.name }]}>
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()}><ArrowLeft className="w-4 h-4" /></Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-gray-900">{partner.name}</h1>
            <Badge variant={partner.type === "reseller" ? "info" : "purple"}>{partner.type === "reseller" ? "Reseller" : "White-Label"}</Badge>
            <Badge variant={partner.status === "active" ? "success" : "warning"} dot>{partner.status}</Badge>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">Joined {partner.joinedAt}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Sub-Tenants", value: partner.subTenants },
          { label: "MRR", value: formatCurrency(partner.mrr) },
          { label: "Commission Rate", value: `${partner.commissionRate}%` },
          { label: "Commission/mo", value: formatCurrency(partner.commissionThisMonth) },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4"><p className="text-xs text-gray-500">{s.label}</p><p className="text-lg font-bold text-gray-900 mt-1">{s.value}</p></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-gray-900">Contact</h3>
          {[["Name", partner.contactName], ["Email", partner.contactEmail], ["Mobile", partner.contactMobile]].map(([k, v]) => (
            <div key={k as string} className="flex gap-2 text-sm"><span className="text-gray-400 w-24 shrink-0">{k}</span><span className="font-medium text-gray-900">{v}</span></div>
          ))}
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-gray-900">White-Label Configuration</h3>
          {partner.type === "white_label" ? (
            <>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-gray-500" /><span className="text-sm text-gray-700">Custom Domain</span></div>
                {partner.branding.domain ? <Badge variant="success">Configured</Badge> : <Badge variant="default">Not Set</Badge>}
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2"><Palette className="w-4 h-4 text-gray-500" /><span className="text-sm text-gray-700">Custom Logo</span></div>
                {partner.branding.logo ? <Badge variant="success">Uploaded</Badge> : <Badge variant="default">Default</Badge>}
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2"><Palette className="w-4 h-4 text-gray-500" /><span className="text-sm text-gray-700">Brand Colors</span></div>
                {partner.branding.colors ? <Badge variant="success">Custom</Badge> : <Badge variant="default">Default</Badge>}
              </div>
              {partner.customDomain && <code className="block p-2 bg-gray-100 rounded-lg text-xs font-mono text-gray-700">{partner.customDomain}</code>}
              <Button size="sm" variant="outline" onClick={() => success("Saved", "White-label config updated. (Simulated)")}>Edit Branding</Button>
            </>
          ) : (
            <Alert variant="info">This is a Reseller partner. White-label features are not enabled. Upgrade to White-Label to offer custom branding.</Alert>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
