"use client"
import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { MOCK_CLIENTS, MOCK_CLIENT_INVOICES, MOCK_FILINGS } from "@/lib/mock/accountant"
import { formatCurrency } from "@/lib/utils"
import {
  Building2, ArrowLeft, FileText, Truck, BarChart3, Settings, CreditCard,
  CheckCircle, Clock, AlertTriangle,
} from "lucide-react"

const filingCfg = {
  filed:   { label: "Filed",   variant: "success" as const, icon: CheckCircle,   color: "text-green-500" },
  pending: { label: "Pending", variant: "warning" as const, icon: Clock,         color: "text-amber-500" },
  overdue: { label: "Overdue", variant: "error"   as const, icon: AlertTriangle, color: "text-red-500" },
}

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { setActiveClient, clearActiveClient, activeWorkspace } = useWorkspaceStore()

  const client = MOCK_CLIENTS.find((c) => c.id === id)

  useEffect(() => {
    if (client) setActiveClient(client.id, client.clientName, client.clientGstin)
  }, [client, setActiveClient])

  if (!client) {
    return (
      <AccountantLayout>
        <div className="text-center py-16">
          <p className="text-gray-500">Client not found.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => router.push("/accountant/clients")}>Back to Clients</Button>
        </div>
      </AccountantLayout>
    )
  }

  const invoices = MOCK_CLIENT_INVOICES.filter((i) => i.clientId === client.id)
  const filings = MOCK_FILINGS.filter((f) => f.clientId === client.id)
  const g1 = filingCfg[client.filingStatus.gstr1]
  const g3b = filingCfg[client.filingStatus.gstr3b]

  return (
    <AccountantLayout breadcrumbs={[
      { label: "Dashboard", href: "/accountant/dashboard" },
      { label: "Clients", href: "/accountant/clients" },
      { label: client.clientName },
    ]}>
      {/* Client header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
            <Building2 className="w-7 h-7 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{client.clientName}</h1>
            <p className="text-sm text-gray-500">{client.legalName}</p>
            <p className="font-mono text-blue-600 font-semibold text-sm mt-0.5">{client.clientGstin}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Badge variant={client.billingModel === "accountant_pays" ? "info" : "purple"}>
            {client.billingModel === "accountant_pays" ? "Firm Pays" : "Client Pays"}
          </Badge>
          <Badge variant={client.delegationStatus === "active" ? "success" : "warning"} dot>
            {client.delegationStatus === "active" ? "Active" : "Pending"}
          </Badge>
        </div>
      </div>

      {/* Client tabs */}
      <Tabs defaultValue="overview">
        <TabsList variant="underline">
          <TabsTrigger value="overview" variant="underline">Overview</TabsTrigger>
          <TabsTrigger value="invoices" variant="underline">Invoices ({invoices.length})</TabsTrigger>
          <TabsTrigger value="filings" variant="underline">Filings ({filings.length})</TabsTrigger>
          <TabsTrigger value="settings" variant="underline">Settings</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="mt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { label: "GSTINs", value: client.gstinCount, icon: Building2, color: "text-blue-600" },
              { label: "Invoices This Month", value: client.invoicesThisMonth, icon: FileText, color: "text-green-600" },
              { label: "Total Value", value: formatCurrency(client.totalInvoiceValue), icon: BarChart3, color: "text-purple-600" },
              { label: "IRNs Generated", value: client.irnsThisMonth, icon: CheckCircle, color: "text-green-600" },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-gray-500">{s.label}</p>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <p className="text-xl font-bold text-gray-900">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Contact info */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">Contact Information</h3>
              {[
                ["Contact Name", client.contactName],
                ["Email", client.contactEmail],
                ["Mobile", client.contactMobile],
                ["State", `${client.clientState} (${client.clientStateCode})`],
                ["Added On", client.addedAt],
                ["Last Activity", client.lastActivity],
              ].map(([k, v]) => (
                <div key={k as string} className="flex items-start gap-2 text-sm">
                  <span className="text-gray-400 w-32 shrink-0">{k}</span>
                  <span className="font-medium text-gray-900">{v}</span>
                </div>
              ))}
            </div>

            {/* Filing status */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">Filing Status — January 2024</h3>
              {[
                { label: "GSTR-1", cfg: g1 },
                { label: "GSTR-3B", cfg: g3b },
              ].map((f) => (
                <div key={f.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <f.cfg.icon className={`w-4 h-4 ${f.cfg.color}`} />
                    <span className="text-sm font-medium text-gray-900">{f.label}</span>
                  </div>
                  <Badge variant={f.cfg.variant} dot>{f.cfg.label}</Badge>
                </div>
              ))}
              <p className="text-xs text-gray-400 pt-1">Demo deadlines — not authoritative tax advice.</p>
            </div>
          </div>

          {/* Quick actions */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Create Invoice", href: `/accountant/clients/${client.id}/invoices`, icon: FileText, color: "blue" },
              { label: "E-Way Bills", href: `/accountant/clients/${client.id}/eway-bills`, icon: Truck, color: "amber" },
              { label: "Reports", href: `/accountant/clients/${client.id}/reports`, icon: BarChart3, color: "green" },
              { label: "Settings", href: `/accountant/clients/${client.id}/settings`, icon: Settings, color: "purple" },
            ].map((a) => (
              <Link key={a.label} href={a.href}
                className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group">
                <div className={`w-9 h-9 bg-${a.color}-50 rounded-lg flex items-center justify-center`}>
                  <a.icon className={`w-4 h-4 text-${a.color}-600`} />
                </div>
                <span className="text-sm font-medium text-gray-700">{a.label}</span>
              </Link>
            ))}
          </div>
        </TabsContent>

        {/* Invoices */}
        <TabsContent value="invoices" className="mt-5">
          {invoices.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
              <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No invoices for this client yet.</p>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>{["Invoice No.", "Date", "Buyer", "Amount", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}</tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3.5 font-medium text-blue-600">{inv.invoiceNumber}</td>
                      <td className="px-4 py-3.5 text-gray-500">{inv.date}</td>
                      <td className="px-4 py-3.5 text-gray-700 max-w-40 truncate">{inv.buyerName}</td>
                      <td className="px-4 py-3.5 font-semibold">{formatCurrency(inv.amount)}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant={inv.status === "generated" ? "success" : inv.status === "cancelled" ? "default" : "warning"} dot>
                          {inv.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* Filings */}
        <TabsContent value="filings" className="mt-5">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{["Filing", "Due Date", "Status", "Notes"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filings.map((f) => {
                  const cfg = filingCfg[f.status]
                  return (
                    <tr key={f.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3.5 font-medium text-gray-900">{f.filingType}</td>
                      <td className="px-4 py-3.5 text-gray-500">{f.dueDate}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant={cfg.variant} dot>{cfg.label}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-500">{f.notes ?? "—"}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings" className="mt-5">
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-900">Client Access Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">Delegation Status</p>
                  <p className="text-xs text-gray-500">Access to this client&apos;s data</p>
                </div>
                <Badge variant={client.delegationStatus === "active" ? "success" : "warning"} dot>
                  {client.delegationStatus === "active" ? "Active" : "Pending"}
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">Billing Owner</p>
                  <p className="text-xs text-gray-500">Who pays for the subscription</p>
                </div>
                <Badge variant={client.billingModel === "accountant_pays" ? "info" : "purple"}>
                  {client.billingModel === "accountant_pays" ? "Firm Pays" : "Client Pays"}
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-red-900">Revoke Access</p>
                  <p className="text-xs text-red-600">Remove this client from your firm immediately</p>
                </div>
                <Button size="sm" variant="danger">Revoke</Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </AccountantLayout>
  )
}
