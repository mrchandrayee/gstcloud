"use client"
import { useState } from "react"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { EmptyState } from "@/components/ui/empty-state"
import { Alert } from "@/components/feedback/alert"
import { useToast } from "@/components/ui/toast"
import { MOCK_EWAY_BILLS, simulateEWBGeneration } from "@/lib/mock/business"
import { EWayBill } from "@/types/business"
import { formatCurrency } from "@/lib/utils"
import { Plus, Search, Truck, XCircle, Eye, Car } from "lucide-react"

const statusCfg = {
  active:    { label: "Active",    variant: "success" as const },
  cancelled: { label: "Cancelled", variant: "error"   as const },
  expired:   { label: "Expired",   variant: "default" as const },
  extended:  { label: "Extended",  variant: "info"    as const },
}

export default function EWayBillsPage() {
  const { success, error: toastError } = useToast()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [cancelTarget, setCancelTarget] = useState<EWayBill | null>(null)
  const [updateVehicleTarget, setUpdateVehicleTarget] = useState<EWayBill | null>(null)
  const [newVehicle, setNewVehicle] = useState("")
  const [loading, setLoading] = useState(false)

  const filtered = MOCK_EWAY_BILLS.filter((e) => {
    if (statusFilter && e.status !== statusFilter) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        e.ewbNumber?.includes(q) ||
        e.invoiceNumber.toLowerCase().includes(q) ||
        e.toName.toLowerCase().includes(q)
      )
    }
    return true
  })

  const handleCancel = async () => {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 1000))
    setLoading(false)
    setCancelTarget(null)
    success("E-Way Bill Cancelled", `EWB ${cancelTarget?.ewbNumber} cancelled.`)
  }

  const handleVehicleUpdate = async () => {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    setLoading(false)
    setUpdateVehicleTarget(null)
    success("Vehicle Updated", `Vehicle number updated to ${newVehicle}.`)
  }

  return (
    <BusinessLayout breadcrumbs={[{ label: "Dashboard", href: "/business/dashboard" }, { label: "E-Way Bills" }]}>
      <PageHeader
        title="E-Way Bills"
        subtitle="Generate and manage e-way bills for goods movement"
        actions={
          <Button asChild size="sm">
            <Link href="/business/eway-bills/create">
              <Plus className="w-4 h-4" />
              Generate E-Way Bill
            </Link>
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total", value: MOCK_EWAY_BILLS.length },
          { label: "Active", value: MOCK_EWAY_BILLS.filter((e) => e.status === "active").length, color: "text-green-600" },
          { label: "Expired", value: MOCK_EWAY_BILLS.filter((e) => e.status === "expired").length, color: "text-gray-500" },
          { label: "Cancelled", value: MOCK_EWAY_BILLS.filter((e) => e.status === "cancelled").length, color: "text-red-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${s.color ?? "text-gray-900"}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search EWB number, invoice, consignee…" value={search}
              onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "", label: "All Statuses" },
              { value: "active", label: "Active" },
              { value: "expired", label: "Expired" },
              { value: "cancelled", label: "Cancelled" },
            ]} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Truck} title="No e-way bills found"
          description="Generate your first e-way bill for goods movement."
          action={<Button asChild><Link href="/business/eway-bills/create"><Plus className="w-4 h-4" />Generate E-Way Bill</Link></Button>} />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {["EWB Number", "Invoice", "Route", "Vehicle", "Value", "Valid Until", "Status", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((ewb) => {
                const cfg = statusCfg[ewb.status]
                return (
                  <tr key={ewb.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-mono font-semibold text-gray-900 text-xs">{ewb.ewbNumber ?? "Pending"}</p>
                    </td>
                    <td className="px-4 py-3.5 text-blue-600 font-medium">{ewb.invoiceNumber}</td>
                    <td className="px-4 py-3.5">
                      <p className="text-gray-700 text-xs">{ewb.fromState}</p>
                      <p className="text-gray-400 text-xs">→ {ewb.toState}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-gray-700">{ewb.vehicleNumber ?? "—"}</td>
                    <td className="px-4 py-3.5 font-semibold">{formatCurrency(ewb.totalValue)}</td>
                    <td className="px-4 py-3.5 text-xs text-gray-500">{ewb.validUntil?.slice(0, 10) ?? "—"}</td>
                    <td className="px-4 py-3.5"><Badge variant={cfg.variant} dot>{cfg.label}</Badge></td>
                    <td className="px-4 py-3.5">
                      <div className="flex gap-1.5">
                        {ewb.status === "active" && (
                          <>
                            <Button size="xs" variant="ghost" onClick={() => { setUpdateVehicleTarget(ewb); setNewVehicle(ewb.vehicleNumber ?? "") }}>
                              <Car className="w-3.5 h-3.5" />
                            </Button>
                            <Button size="xs" variant="ghost" onClick={() => setCancelTarget(ewb)}>
                              <XCircle className="w-3.5 h-3.5 text-red-400" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Cancel modal */}
      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancel E-Way Bill"
        message={`Are you sure you want to cancel EWB ${cancelTarget?.ewbNumber}? This action cannot be undone.`}
        confirmLabel="Yes, Cancel"
        variant="danger"
        loading={loading}
      />

      {/* Update vehicle modal */}
      <Modal
        open={!!updateVehicleTarget}
        onClose={() => setUpdateVehicleTarget(null)}
        title="Update Vehicle Details"
        description={`Update vehicle for EWB ${updateVehicleTarget?.ewbNumber}`}
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setUpdateVehicleTarget(null)}>Cancel</Button>
            <Button size="sm" onClick={handleVehicleUpdate} loading={loading}>Update Vehicle</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="New Vehicle Number" value={newVehicle} onChange={(e) => setNewVehicle(e.target.value.toUpperCase())} placeholder="MH02AB1234" />
          <Select label="Reason for Update"
            options={[
              { value: "1", label: "Due to Break Down" },
              { value: "2", label: "Due to Trans Shipment" },
              { value: "3", label: "Others" },
            ]} />
        </div>
      </Modal>
    </BusinessLayout>
  )
}
