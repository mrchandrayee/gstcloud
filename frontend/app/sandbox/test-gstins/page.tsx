"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { Modal } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { mockSandboxGstins } from "@/lib/mock-data"
import { SandboxGSTIN } from "@/types"
import { FlaskConical, Plus, Trash2, Key, Terminal, ArrowRight } from "lucide-react"

export default function SandboxTestGstinsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [testGstins, setTestGstins] = useState<SandboxGSTIN[]>(mockSandboxGstins)
  const [selectedGstin, setSelectedGstin] = useState<SandboxGSTIN | null>(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  const handleDelete = () => {
    if (!selectedGstin) return
    setTestGstins(testGstins.filter((g) => g.id !== selectedGstin.id))
    setIsDeleteModalOpen(false)
    toast("success", "Test GSTIN Removed", `${selectedGstin.gstin} deleted.`)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Sandbox", href: "/sandbox" },
            { label: "Test GSTINs" },
          ]}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sandbox Test GSTINs</h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage dummy generated GSTINs and verified staging entities for e-invoice testing.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/sandbox/test-gstins/dummy">
              <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Dummy GSTIN
              </Button>
            </Link>
            <Link href="/sandbox/test-gstins/valid">
              <Button size="sm" variant="outline" className="text-xs font-semibold">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Valid Test GSTIN
              </Button>
            </Link>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Test GSTIN</th>
                  <th className="py-3 px-4">Trade Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">OTP Status</th>
                  <th className="py-3 px-4">IRP Credentials</th>
                  <th className="py-3 px-4">API Access</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {testGstins.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-amber-700">{item.gstin}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{item.tradeName}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border">
                        {item.testType}
                      </span>
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={item.otpStatus} /></td>
                    <td className="py-3 px-4"><StatusBadge status={item.irpCredentialsStatus} /></td>
                    <td className="py-3 px-4"><StatusBadge status={item.apiAccessStatus} /></td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href="/api-explorer">
                          <Button variant="outline" size="sm" className="h-7 text-[11px]">
                            Test API
                          </Button>
                        </Link>
                        <button
                          onClick={() => {
                            setSelectedGstin(item)
                            setIsDeleteModalOpen(true)
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Delete Modal */}
        <Modal
          open={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Remove Test GSTIN"
        >
          <div className="p-4 space-y-4 text-xs">
            <p className="text-slate-600">
              Are you sure you want to remove test GSTIN <span className="font-mono font-bold">{selectedGstin?.gstin}</span>?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setIsDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleDelete}>
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  )
}
