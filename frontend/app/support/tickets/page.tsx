"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { Modal } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { mockSupportTickets } from "@/lib/mock-data"
import { SupportTicket } from "@/types"
import { MessageSquare, Plus, CheckCircle2, Clock, AlertTriangle } from "lucide-react"

export default function SupportTicketsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [tickets, setTickets] = useState<SupportTicket[]>(mockSupportTickets)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newTicket, setNewTicket] = useState({
    subject: "",
    category: "technical",
    priority: "medium",
    description: "",
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTicket.subject) return
    const ticket: SupportTicket = {
      id: Date.now().toString(),
      ticketId: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: newTicket.subject,
      description: newTicket.description,
      category: newTicket.category,
      priority: newTicket.priority as any,
      status: "open",
      createdBy: "Chandrayee Singh",
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    setTickets([ticket, ...tickets])
    setIsCreateModalOpen(false)
    setNewTicket({ subject: "", category: "technical", priority: "medium", description: "" })
    toast("success", "Support Ticket Created", `Reference #${ticket.ticketId} logged.`)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "Help & Support", href: "/support" }, { label: "Support Tickets" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Support Tickets Desk</h1>
            <p className="text-sm text-slate-500 mt-1">
              Track technical inquiries, NIC error escalations, and quota expansion requests.
            </p>
          </div>

          <Button
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Open New Ticket
          </Button>
        </div>

        {/* Tickets Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Ticket Reference</th>
                  <th className="py-3 px-4">Subject & Details</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">{t.ticketId}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{t.subject}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-sm">{t.description}</p>
                    </td>
                    <td className="py-3 px-4 capitalize text-slate-600">{t.category}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                          t.priority === "high"
                            ? "bg-red-50 text-red-700"
                            : t.priority === "medium"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={t.status} /></td>
                    <td className="py-3 px-4 text-right text-slate-400 font-mono text-[11px]">
                      {new Date(t.createdAt).toISOString().slice(0,10)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        <Modal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Submit Engineering Support Ticket"
        >
          <form onSubmit={handleCreate} className="p-4 space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Subject *</label>
              <input
                type="text"
                required
                value={newTicket.subject}
                onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                placeholder="Brief summary of the issue..."
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">Category</label>
                <select
                  value={newTicket.category}
                  onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  <option value="technical">Technical / API Error</option>
                  <option value="billing">Billing & Quota</option>
                  <option value="compliance">Government Compliance</option>
                  <option value="other">Other Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">Priority</label>
                <select
                  value={newTicket.priority}
                  onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  <option value="low">Low (General Inquiry)</option>
                  <option value="medium">Medium (Standard)</option>
                  <option value="high">High (Production Blocker)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Detailed Description *</label>
              <textarea
                rows={4}
                required
                value={newTicket.description}
                onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                placeholder="Provide error logs, Request IDs, or steps to reproduce..."
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-blue-600 text-white font-semibold">
                Submit Support Ticket
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  )
}
