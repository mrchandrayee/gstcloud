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
import { mockTeamMembers } from "@/lib/mock-data"
import { TeamMember } from "@/types"
import { Users, Plus, Search, Mail, ShieldCheck, Trash2, Edit } from "lucide-react"

export default function UsersManagementPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [members, setMembers] = useState<TeamMember[]>(mockTeamMembers)
  const [searchQuery, setSearchQuery] = useState("")
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [newInvite, setNewInvite] = useState({ name: "", email: "", role: "developer" })

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.role.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newInvite.email || !newInvite.name) return
    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: newInvite.name,
      email: newInvite.email,
      role: newInvite.role as any,
      permissions: ["read", "write"],
      status: "pending",
      invitedAt: new Date(),
    }
    setMembers([...members, newMember])
    setIsInviteModalOpen(false)
    setNewInvite({ name: "", email: "", role: "developer" })
    toast("success", "Invitation Sent", `Sent team invite to ${newMember.email}`)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "Administration", href: "/settings" }, { label: "Team Members & Access" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Team Members & Access Control</h1>
            <p className="text-sm text-slate-500 mt-1">
              Invite organization developers, accountants, and administrators with role-based access control.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/roles">
              <Button variant="outline" size="sm" className="text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Permissions Matrix
              </Button>
            </Link>
            <Button
              size="sm"
              onClick={() => setIsInviteModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Invite Member
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, role..."
              className="pl-9 text-xs"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">Total: {filteredMembers.length} Members</span>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Name & Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Login</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{member.name}</p>
                      <p className="text-[11px] text-slate-400">{member.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border uppercase">
                        {member.role.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={member.status} /></td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                      {member.lastActive ? new Date(member.lastActive).toISOString().slice(0,10) : "Never"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setMembers(members.filter((m) => m.id !== member.id))
                            toast("info", "Member Removed")
                          }}
                          className="h-7 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invite Member Modal */}
        <Modal
          open={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
          title="Invite New Team Member"
        >
          <form onSubmit={handleSendInvite} className="p-4 space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={newInvite.name}
                onChange={(e) => setNewInvite({ ...newInvite, name: e.target.value })}
                placeholder="e.g. Priyanshu Roy"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Work Email Address *</label>
              <input
                type="email"
                required
                value={newInvite.email}
                onChange={(e) => setNewInvite({ ...newInvite, email: e.target.value })}
                placeholder="p.roy@company.com"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Assigned Role *</label>
              <select
                value={newInvite.role}
                onChange={(e) => setNewInvite({ ...newInvite, role: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg bg-white"
              >
                <option value="super_admin">Super Admin (Full Access)</option>
                <option value="admin">Admin (Manage GSTINs & Users)</option>
                <option value="developer">Developer (API Keys & Logs)</option>
                <option value="accountant">Accountant (Invoices & Reports)</option>
                <option value="viewer">Viewer (Read-Only)</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setIsInviteModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-blue-600 text-white font-semibold">
                Send Invitation Email
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  )
}
