"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/ui/status-badge"
import { Modal } from "@/components/ui/modal"
import { mockGstins } from "@/lib/mock-data"
import { GSTIN } from "@/types"
import { useToast } from "@/components/ui/toast"
import {
  Building2,
  Plus,
  Search,
  Download,
  Upload,
  MoreVertical,
  CheckCircle2,
  ShieldAlert,
  Key,
  ExternalLink,
  Edit,
  Trash2,
  Filter,
} from "lucide-react"

export default function GSTINListPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [gstins, setGstins] = useState<GSTIN[]>(mockGstins)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [envFilter, setEnvFilter] = useState("all")
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [selectedGstin, setSelectedGstin] = useState<GSTIN | null>(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  // Filter GSTINs
  const filteredGstins = gstins.filter((g) => {
    const matchesSearch =
      g.gstin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.legalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.tradeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.state.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "all" || g.status === statusFilter
    const matchesEnv = envFilter === "all" || g.environment === envFilter

    return matchesSearch && matchesStatus && matchesEnv
  })

  const handleDelete = () => {
    if (!selectedGstin) return
    setGstins(gstins.filter((g) => g.id !== selectedGstin.id))
    setIsDeleteModalOpen(false)
    toast("success", "GSTIN Removed", `${selectedGstin.gstin} was deleted from this organization.`)
  }

  const handleExportCSV = () => {
    const headers = "GSTIN,Legal Name,Trade Name,State,Status,Environment\n"
    const rows = filteredGstins.map(g => `"${g.gstin}","${g.legalName}","${g.tradeName}","${g.state}","${g.status}","${g.environment}"`).join("\n")
    const blob = new Blob([headers + rows], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `GSTIN_Export_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    toast("success", "Export Complete", "GSTIN list downloaded as CSV.")
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "GSTIN Management" }]} />

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">GSTIN Management</h1>
            <p className="text-sm text-slate-500 mt-1">
              Onboard and manage authorized taxpayer GSTINs across Sandbox and Production environments.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsImportModalOpen(true)}
              className="text-xs font-semibold"
            >
              <Upload className="w-3.5 h-3.5 mr-1.5" /> Import CSV
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" /> Export
            </Button>

            <Link href="/gstins/add">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
                <Plus className="w-3.5 h-3.5 mr-1.5" /> Onboard GSTIN
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Total Registered GSTINs</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{gstins.length}</p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-emerald-600 font-medium">Active & Authorized</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{gstins.filter((g) => g.status === "active").length}</p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-amber-600 font-medium">Pending OTP Verification</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{gstins.filter((g) => g.status === "pending").length}</p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-indigo-600 font-medium">Sandbox Test GSTINs</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{gstins.filter((g) => g.environment === "sandbox").length}</p>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by GSTIN, Legal Name, State..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Env:</span>
              <select
                value={envFilter}
                onChange={(e) => setEnvFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
              >
                <option value="all">All Envs</option>
                <option value="production">Production</option>
                <option value="sandbox">Sandbox</option>
              </select>
            </div>
          </div>
        </div>

        {/* GSTIN Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">GSTIN / Taxpayer</th>
                  <th className="py-3 px-4">State & Code</th>
                  <th className="py-3 px-4">Taxpayer Type</th>
                  <th className="py-3 px-4">Environment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">API Access</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGstins.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400">
                      No matching GSTIN records found.
                    </td>
                  </tr>
                ) : (
                  filteredGstins.map((gstin) => (
                    <tr key={gstin.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link href={`/gstins/${gstin.id}`} className="hover:underline">
                          <p className="font-mono font-bold text-blue-600 text-xs">{gstin.gstin}</p>
                          <p className="font-semibold text-slate-800 text-xs mt-0.5">{gstin.tradeName}</p>
                          <p className="text-[11px] text-slate-400 truncate max-w-xs">{gstin.legalName}</p>
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">
                        {gstin.state} <span className="text-slate-400 text-[11px]">({gstin.stateCode})</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{gstin.taxpayerType}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${
                            gstin.environment === "sandbox"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-emerald-50 text-emerald-800 border-emerald-200"
                          }`}
                        >
                          {gstin.environment.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={gstin.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                          <span className={`w-2 h-2 rounded-full ${gstin.apiStatus === "active" ? "bg-emerald-500" : "bg-amber-400"}`} />
                          {gstin.apiStatus === "active" ? "Connected" : "Not Linked"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link href={`/gstins/${gstin.id}`}>
                            <Button variant="outline" size="sm" className="h-7 px-2 text-[11px]">
                              Details
                            </Button>
                          </Link>
                          <Link href={`/gstins/${gstin.id}/api-access`}>
                            <Button variant="outline" size="sm" className="h-7 px-2 text-[11px] text-blue-600 hover:text-blue-700">
                              API
                            </Button>
                          </Link>
                          <button
                            onClick={() => {
                              setSelectedGstin(gstin)
                              setIsDeleteModalOpen(true)
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                            title="Remove GSTIN"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <Modal
          open={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Remove GSTIN Authorization"
        >
          <div className="p-4 space-y-4">
            <p className="text-xs text-slate-600">
              Are you sure you want to remove <span className="font-mono font-bold text-slate-900">{selectedGstin?.gstin}</span> ({selectedGstin?.tradeName})?
              All associated IRP API tokens and automated e-invoice sync pipelines will be deactivated.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setIsDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleDelete}>
                Confirm Removal
              </Button>
            </div>
          </div>
        </Modal>

        {/* Import CSV Modal */}
        <Modal
          open={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          title="Bulk Import Taxpayer GSTINs"
        >
          <div className="p-4 space-y-4 text-xs">
            <p className="text-slate-600">
              Upload a standard CSV or Excel file containing GSTIN, Trade Name, Authorized Signatory Email, and Mobile numbers.
            </p>
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 cursor-pointer">
              <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="font-medium text-slate-700">Drop your GSTIN list (.csv) here or browse</p>
              <p className="text-slate-400 text-[11px] mt-1">Download sample template</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setIsImportModalOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" className="bg-blue-600 text-white" onClick={() => {
                setIsImportModalOpen(false)
                toast("success", "Import Started", "Batch importing 5 GSTIN records...")
              }}>
                Upload & Process
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  )
}
