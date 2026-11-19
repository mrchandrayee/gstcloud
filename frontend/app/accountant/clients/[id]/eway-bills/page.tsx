"use client"
import { useParams } from "next/navigation"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/utils"
import { Plus, Truck } from "lucide-react"

const mockEWBs = [
  { id: "ew1", ewbNo: "351234567890", invoice: "ACME/2024/INV/023", route: "MH → KA", vehicle: "MH02AB1234", value: 165200, status: "active", validUntil: "2024-01-19" },
  { id: "ew2", ewbNo: "351234567891", invoice: "ACME/2024/INV/022", route: "MH → DL", vehicle: "MH04CD5678", value: 59000, status: "expired", validUntil: "2024-01-14" },
]

export default function ClientEWBsPage() {
  const { id } = useParams<{ id: string }>()
  return (
    <AccountantLayout breadcrumbs={[
      { label: "Dashboard", href: "/accountant/dashboard" },
      { label: "Clients", href: "/accountant/clients" },
      { label: "E-Way Bills" },
    ]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">E-Way Bills</h1>
          <p className="text-sm text-gray-500 mt-0.5">Goods movement for this client</p>
        </div>
        <Button size="sm"><Plus className="w-4 h-4" />Generate E-Way Bill</Button>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{["EWB Number", "Invoice", "Route", "Vehicle", "Value", "Valid Until", "Status"].map((h) => (
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {mockEWBs.map((ewb) => (
              <tr key={ewb.id} className="hover:bg-gray-50">
                <td className="px-4 py-3.5 font-mono text-xs font-semibold">{ewb.ewbNo}</td>
                <td className="px-4 py-3.5 text-blue-600 font-medium">{ewb.invoice}</td>
                <td className="px-4 py-3.5 text-gray-600 text-xs">{ewb.route}</td>
                <td className="px-4 py-3.5 font-mono text-xs">{ewb.vehicle}</td>
                <td className="px-4 py-3.5 font-semibold">{formatCurrency(ewb.value)}</td>
                <td className="px-4 py-3.5 text-xs text-gray-500">{ewb.validUntil}</td>
                <td className="px-4 py-3.5"><Badge variant={ewb.status === "active" ? "success" : "default"} dot>{ewb.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AccountantLayout>
  )
}
