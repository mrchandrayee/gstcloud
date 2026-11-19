"use client"
import { useParams } from "next/navigation"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MOCK_CLIENTS } from "@/lib/mock/accountant"
import { Building2, CheckCircle, AlertTriangle } from "lucide-react"

export default function ClientGSTINsPage() {
  const { id } = useParams<{ id: string }>()
  const client = MOCK_CLIENTS.find((c) => c.id === id)

  return (
    <AccountantLayout breadcrumbs={[
      { label: "Dashboard", href: "/accountant/dashboard" },
      { label: "Clients", href: "/accountant/clients" },
      { label: "GSTINs" },
    ]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Client GSTINs</h1>
        <p className="text-sm text-gray-500 mt-0.5">{client?.clientName}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: client?.gstinCount ?? 1 }).map((_, idx) => (
          <div key={idx} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <code className="font-mono font-semibold text-gray-900 text-sm">{client?.clientGstin}</code>
                  <Badge variant="success" dot>Active</Badge>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">{client?.clientName}</p>
                <p className="text-xs text-gray-400 mt-1">{client?.clientState} ({client?.clientStateCode})</p>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" /><span className="text-xs text-gray-600">IRP Configured</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" /><span className="text-xs text-gray-600">API Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AccountantLayout>
  )
}
