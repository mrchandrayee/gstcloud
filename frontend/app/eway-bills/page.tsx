"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/ui/status-badge"
import { Modal } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { mockEWayBills } from "@/lib/mock-data"
import { EWayBill } from "@/types"
import {
  Truck,
  Plus,
  Search,
  Download,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Edit,
  XCircle,
} from "lucide-react"

export default function EWayBillsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [ewbs, setEwbs] = useState<EWayBill[]>(mockEWayBills)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false)
  const [isUpdateVehicleModalOpen, setIsUpdateVehicleModalOpen] = useState(false)
  const [selectedEwb, setSelectedEwb] = useState<EWayBill | null>(null)
  const [newVehicleNumber, setNewVehicleNumber] = useState("MH02EZ9988")

  const filteredEwbs = ewbs.filter((ewb) => {
    const matchesSearch =
      ewb.ewbNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ewb.gstin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ewb.vehicleNumber && ewb.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus = statusFilter === "all" || ewb.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleUpdateVehicle = () => {
    if (!selectedEwb) return
    setEwbs(
      ewbs.map((e) =>
        e.id === selectedEwb.id ? { ...e, vehicleNumber: newVehicleNumber } : e
      )
    )
    setIsUpdateVehicleModalOpen(false)
    toast("success", "Vehicle Updated", `Updated vehicle to ${newVehicleNumber} for EWB ${selectedEwb.ewbNo}`)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "E-Way Bills Management" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">E-Way Bills Management</h1>
            <p className="text-sm text-slate-500 mt-1">
              Generate Part-A and Part-B consignment transit permits linked directly to registered IRNs.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsGenerateModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Generate E-Way Bill
            </Button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Total E-Way Bills</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{ewbs.length}</p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-emerald-600 font-medium">Active Transit</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {ewbs.filter((e) => e.status === "active").length}
            </p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-amber-600 font-medium">Pending Transit</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {ewbs.filter((e) => e.status === "pending").length}
            </p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Inactive / Expired</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {ewbs.filter((e) => e.status === "inactive").length}
            </p>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by EWB Number, Vehicle, GSTIN..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
            >
              <option value="all">All E-Way Bills</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">E-Way Bill Number</th>
                  <th className="py-3 px-4">Consignor GSTIN</th>
                  <th className="py-3 px-4">Vehicle Number</th>
                  <th className="py-3 px-4">Valid Until</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEwbs.map((ewb) => (
                  <tr key={ewb.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">
                      {ewb.ewbNo}
                      <p className="text-[11px] font-sans text-slate-400 font-normal">
                        Generated {new Date(ewb.generatedAt).toISOString().slice(0,10)}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-700">{ewb.gstin}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900">{ewb.vehicleNumber || "—"}</td>
                    <td className="py-3 px-4 font-medium text-slate-600">
                      {new Date(ewb.validUntil).toISOString().slice(0,10)}
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={ewb.status} /></td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedEwb(ewb)
                            setIsUpdateVehicleModalOpen(true)
                          }}
                          className="h-7 text-[11px]"
                        >
                          <Edit className="w-3 h-3 mr-1" /> Update Vehicle
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEwbs(ewbs.map((e) => (e.id === ewb.id ? { ...e, status: "inactive" } : e)))
                            toast("success", "E-Way Bill Inactivated", `${ewb.ewbNo} marked inactive.`)
                          }}
                          className="h-7 text-[11px] text-red-600"
                        >
                          Cancel
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Generate EWB Modal */}
        <Modal
          open={isGenerateModalOpen}
          onClose={() => setIsGenerateModalOpen(false)}
          title="Generate E-Way Bill from Existing IRN"
        >
          <div className="p-4 space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Registered IRN String *</label>
              <input
                type="text"
                placeholder="Paste 64-character IRN..."
                className="w-full px-3 py-2 border rounded-lg font-mono text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">Transporter ID / GSTIN</label>
                <input type="text" placeholder="27AABCT1234A1Z9" className="w-full px-3 py-2 border rounded-lg uppercase" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">Approx Distance (KM) *</label>
                <input type="number" placeholder="e.g. 450" className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">Vehicle Registration # *</label>
                <input type="text" placeholder="MH02EZ4321" className="w-full px-3 py-2 border rounded-lg font-mono uppercase" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">Transit Doc # (LR/GR)</label>
                <input type="text" placeholder="LR-98401" className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setIsGenerateModalOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-blue-600 text-white font-semibold"
                onClick={() => {
                  setIsGenerateModalOpen(false)
                  toast("success", "E-Way Bill Issued", "EWB #198201948192 generated on Government portal.")
                }}
              >
                Generate E-Way Bill
              </Button>
            </div>
          </div>
        </Modal>

        {/* Update Vehicle Modal */}
        <Modal
          open={isUpdateVehicleModalOpen}
          onClose={() => setIsUpdateVehicleModalOpen(false)}
          title={`Update Vehicle for EWB: ${selectedEwb?.ewbNo}`}
        >
          <div className="p-4 space-y-4 text-xs">
            <p className="text-slate-600">Enter replacement vehicle number for consignment Part-B update.</p>
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">New Vehicle Registration # *</label>
              <input
                type="text"
                value={newVehicleNumber}
                onChange={(e) => setNewVehicleNumber(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 border rounded-lg font-mono uppercase font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Reason for Vehicle Change</label>
              <select className="w-full px-3 py-2 border rounded-lg bg-white">
                <option>Transshipment</option>
                <option>Vehicle Breakdown</option>
                <option>First Time Part-B Updation</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setIsUpdateVehicleModalOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" className="bg-blue-600 text-white font-semibold" onClick={handleUpdateVehicle}>
                Submit Part-B Update
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  )
}
