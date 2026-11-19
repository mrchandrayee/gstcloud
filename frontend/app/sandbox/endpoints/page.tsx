"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { Copy, Terminal, ExternalLink, CheckCircle2 } from "lucide-react"

export default function SandboxEndpointsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()

  const copyEndpoint = (url: string) => {
    navigator.clipboard.writeText(url)
    toast("success", "Endpoint Copied", url)
  }

  const endpointCategories = [
    {
      category: "Authentication",
      endpoints: [
        { method: "POST", path: "/api/v1/auth/token", desc: "Generate temporary GSTN IRP session bearer token (Valid 6h)" },
        { method: "POST", path: "/api/v1/auth/refresh", desc: "Refresh active authentication token before expiration" },
      ],
    },
    {
      category: "E-Invoicing & IRN",
      endpoints: [
        { method: "POST", path: "/api/v1/invoice/generate-irn", desc: "Generate IRN, signed JWT invoice and Base64 QR code" },
        { method: "POST", path: "/api/v1/invoice/cancel-irn", desc: "Cancel an existing registered IRN within 24-hour statutory window" },
        { method: "GET", path: "/api/v1/invoice/details/{irn}", desc: "Lookup registered invoice details, Ack No and signed payload by 64-char IRN" },
      ],
    },
    {
      category: "GSTIN Verification",
      endpoints: [
        { method: "GET", path: "/api/v1/gstin/{gstin}/details", desc: "Fetch live taxpayer registration status, trade name and address from GST portal" },
        { method: "POST", path: "/api/v1/gstin/sync", desc: "Sync organization GSTINs with government registry records" },
      ],
    },
    {
      category: "E-Way Bills",
      endpoints: [
        { method: "POST", path: "/api/v1/ewaybill/generate", desc: "Generate e-way bill with Part-A & Part-B transporter details" },
        { method: "PUT", path: "/api/v1/ewaybill/update-vehicle", desc: "Update vehicle number or trans-doc details for active e-way bill" },
        { method: "POST", path: "/api/v1/ewaybill/cancel", desc: "Cancel active e-way bill before shipment transit" },
      ],
    },
    {
      category: "System & Health",
      endpoints: [
        { method: "GET", path: "/api/v1/health", desc: "Check gateway uptime, latency and upstream NIC connectivity" },
      ],
    },
  ]

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Sandbox", href: "/sandbox" },
            { label: "API Endpoints Catalog" },
          ]}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sandbox API Endpoints</h1>
            <p className="text-sm text-slate-500 mt-1">
              Base Sandbox URL: <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">https://sandbox.api.iapfsai.com</span>
            </p>
          </div>

          <Link href="/api-explorer">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
              <Terminal className="w-3.5 h-3.5 mr-1.5" /> Launch in API Explorer
            </Button>
          </Link>
        </div>

        {/* Categories */}
        <div className="space-y-6">
          {endpointCategories.map((cat) => (
            <div key={cat.category} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 border-b pb-2">{cat.category} Endpoints</h2>

              <div className="space-y-3">
                {cat.endpoints.map((ep, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded uppercase ${
                            ep.method === "POST"
                              ? "bg-blue-100 text-blue-800"
                              : ep.method === "GET"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {ep.method}
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-800">{ep.path}</span>
                      </div>
                      <p className="text-xs text-slate-500">{ep.desc}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyEndpoint(`https://sandbox.api.iapfsai.com${ep.path}`)}
                        className="h-8 text-xs font-medium"
                      >
                        <Copy className="w-3.5 h-3.5 mr-1" /> Copy URL
                      </Button>
                      <Link href="/api-explorer">
                        <Button size="sm" className="h-8 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium">
                          Test API
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  )
}
