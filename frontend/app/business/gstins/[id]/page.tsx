"use client"
import { useParams, useRouter } from "next/navigation"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Alert } from "@/components/feedback/alert"
import { MOCK_GSTINS, MOCK_INVOICES } from "@/lib/mock/business"
import { InvoiceStatusBadge } from "@/components/business/invoice-status-badge"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"
import {
  Building2, CheckCircle, AlertTriangle, Settings,
  FileText, ArrowLeft, ExternalLink,
} from "lucide-react"

export default function GSTINDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const gstin = MOCK_GSTINS.find((g) => g.id === id)

  if (!gstin) {
    return (
      <BusinessLayout>
        <div className="text-center py-16">
          <p className="text-gray-500">GSTIN not found.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => router.back()}>Go Back</Button>
        </div>
      </BusinessLayout>
    )
  }

  const gstinInvoices = MOCK_INVOICES.filter((i) => i.fromGstin === gstin.gstin)

  return (
    <BusinessLayout breadcrumbs={[
      { label: "Dashboard", href: "/business/dashboard" },
      { label: "My GSTINs", href: "/business/gstins" },
      { label: gstin.gstin },
    ]}>
      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
          <Building2 className="w-7 h-7 text-blue-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-gray-900">{gstin.tradeName}</h1>
            <Badge variant={gstin.status === "active" ? "success" : "warning"} dot>
              {gstin.status === "active" ? "Active" : "Pending OTP"}
            </Badge>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{gstin.legalName}</p>
          <p className="font-mono text-blue-600 font-semibold mt-1">{gstin.gstin}</p>
        </div>
        <Button variant="outline" size="sm"><Settings className="w-4 h-4" />Configure</Button>
      </div>

      {gstin.status === "pending_otp" && (
        <Alert variant="warning" className="mb-5">
          OTP verification is pending. <Link href="/business/gstins" className="underline font-medium">Verify now</Link> to enable invoice generation.
        </Alert>
      )}

      <Tabs defaultValue="overview">
        <TabsList variant="underline">
          <TabsTrigger value="overview" variant="underline">Overview</TabsTrigger>
          <TabsTrigger value="invoices" variant="underline">Invoices ({gstinInvoices.length})</TabsTrigger>
          <TabsTrigger value="settings" variant="underline">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">Registration Details</h3>
              {[
                { label: "GSTIN", value: gstin.gstin, mono: true },
                { label: "Legal Name", value: gstin.legalName },
                { label: "Trade Name", value: gstin.tradeName },
                { label: "Registration Type", value: gstin.registrationType },
                { label: "State", value: `${gstin.state} (${gstin.stateCode})` },
                { label: "Pincode", value: gstin.pincode },
              ].map((row) => (
                <div key={row.label} className="flex items-start gap-2 text-sm">
                  <span className="text-gray-400 w-36 shrink-0">{row.label}</span>
                  <span className={`font-medium text-gray-900 ${row.mono ? "font-mono" : ""}`}>{row.value}</span>
                </div>
              ))}
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">API & Integration</h3>
              {[
                { label: "API Access", value: gstin.apiAccess ? "Enabled" : "Disabled", positive: gstin.apiAccess },
                { label: "GSP", value: gstin.gspName ?? "Not configured" },
                { label: "IRP Credentials", value: gstin.irpCredentials?.configured ? `Configured (${gstin.irpCredentials.username})` : "Not configured" },
                { label: "Added Date", value: gstin.addedAt },
                { label: "Verified Date", value: gstin.verifiedAt ?? "Not yet verified" },
                { label: "Last Activity", value: gstin.lastActivity ?? "No activity" },
              ].map((row) => (
                <div key={row.label} className="flex items-start gap-2 text-sm">
                  <span className="text-gray-400 w-36 shrink-0">{row.label}</span>
                  <span className={`font-medium ${row.positive === true ? "text-green-700" : row.positive === false ? "text-gray-500" : "text-gray-900"}`}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="invoices" className="mt-5">
          {gstinInvoices.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
              <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No invoices found for this GSTIN.</p>
              <Button size="sm" className="mt-4" asChild>
                <Link href="/business/invoices/create">Create Invoice</Link>
              </Button>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {["Invoice No.", "Buyer", "Date", "Amount", "Status"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {gstinInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3.5">
                        <Link href={`/business/invoices/${inv.id}`} className="text-blue-600 hover:text-blue-700 font-medium">{inv.invoiceNumber}</Link>
                      </td>
                      <td className="px-4 py-3.5 text-gray-700 max-w-36 truncate">{inv.buyer.legalName}</td>
                      <td className="px-4 py-3.5 text-gray-500">{inv.invoiceDate}</td>
                      <td className="px-4 py-3.5 font-medium">{formatCurrency(inv.grandTotal)}</td>
                      <td className="px-4 py-3.5"><InvoiceStatusBadge status={inv.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="settings" className="mt-5">
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-900">GSTIN Settings</h3>
            <p className="text-sm text-gray-500">Configure IRP credentials and API access for this GSTIN.</p>
            <div className="flex gap-3">
              <Button variant="outline" size="sm">Configure IRP Credentials</Button>
              <Button variant="outline" size="sm">Manage API Access</Button>
              <Button variant="danger" size="sm">Remove GSTIN</Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </BusinessLayout>
  )
}
