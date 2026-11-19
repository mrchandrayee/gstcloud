"use client"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Preview, Section } from "../_components/preview"
import { Trash2 } from "lucide-react"
import { useState } from "react"

export default function ModalsPage() {
  const [sm, setSm] = useState(false)
  const [md, setMd] = useState(false)
  const [lg, setLg] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [confirmLoading, setConfirmLoading] = useState(false)

  const handleConfirm = () => {
    setConfirmLoading(true)
    setTimeout(() => { setConfirmLoading(false); setConfirm(false) }, 1500)
  }

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Modals & Dialogs</h1>
        <p className="text-gray-500">Overlay panels, confirmation dialogs, and drawers.</p>
      </div>

      <Section title="Size Variants">
        <Preview>
          <div className="flex flex-wrap gap-3">
            <Button size="sm" variant="outline" onClick={() => setSm(true)}>Small Modal</Button>
            <Button size="sm" variant="outline" onClick={() => setMd(true)}>Medium Modal</Button>
            <Button size="sm" variant="outline" onClick={() => setLg(true)}>Large Modal</Button>
          </div>
        </Preview>
      </Section>

      <Section title="Confirmation Dialog">
        <Preview>
          <Button
            variant="danger"
            iconLeft={<Trash2 className="w-4 h-4" />}
            onClick={() => setConfirm(true)}
          >
            Delete GSTIN
          </Button>
        </Preview>
      </Section>

      {/* Small modal */}
      <Modal open={sm} onClose={() => setSm(false)} title="Quick Action" size="sm">
        <p className="text-sm text-gray-600">This is a small modal dialog suitable for brief confirmations or single-step forms.</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setSm(false)}>Cancel</Button>
          <Button size="sm" onClick={() => setSm(false)}>Confirm</Button>
        </div>
      </Modal>

      {/* Medium modal */}
      <Modal
        open={md}
        onClose={() => setMd(false)}
        title="Add Team Member"
        description="Invite someone to your organisation"
        size="md"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setMd(false)}>Cancel</Button>
            <Button size="sm" onClick={() => setMd(false)}>Send Invitation</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Full Name" placeholder="Rajesh Kumar" required />
          <Input label="Email Address" placeholder="rajesh@company.com" type="email" required />
          <Select
            label="Role"
            options={[
              { value: "admin", label: "Admin" },
              { value: "accountant", label: "Accountant" },
              { value: "developer", label: "Developer" },
              { value: "viewer", label: "Viewer" },
            ]}
          />
        </div>
      </Modal>

      {/* Large modal */}
      <Modal
        open={lg}
        onClose={() => setLg(false)}
        title="Invoice Details"
        description="INV/2024/001 — ACME Technologies"
        size="lg"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setLg(false)}>Close</Button>
            <Button size="sm">Download PDF</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div><p className="text-xs text-gray-500">Invoice Number</p><p className="text-sm font-medium">INV/2024/001</p></div>
            <div><p className="text-xs text-gray-500">Date</p><p className="text-sm font-medium">15 Jan 2024</p></div>
            <div><p className="text-xs text-gray-500">Supplier GSTIN</p><p className="text-sm font-medium font-mono">27AABCU9603R1ZM</p></div>
            <div><p className="text-xs text-gray-500">Buyer GSTIN</p><p className="text-sm font-medium font-mono">29AAFCD5862R1ZR</p></div>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">IRN</p>
            <p className="text-xs font-mono text-gray-500 break-all">2f8e6c9a7b1d4e3f5c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f</p>
          </div>
        </div>
      </Modal>

      {/* Confirm */}
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={handleConfirm}
        title="Delete GSTIN?"
        message="This will permanently remove 27AABCU9603R1ZM from your account and cancel all associated API access. This action cannot be undone."
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        variant="danger"
        loading={confirmLoading}
      />
    </div>
  )
}
