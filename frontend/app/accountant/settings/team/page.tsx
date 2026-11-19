"use client"
import { useState } from "react"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { Alert } from "@/components/feedback/alert"
import { useToast } from "@/components/ui/toast"
import { MOCK_FIRM_TEAM, FirmMember } from "@/lib/mock/accountant"
import { getInitials } from "@/lib/utils"
import { UserPlus, Trash2, Mail, Shield } from "lucide-react"

const roleCfg: Record<string, { label: string; desc: string; variant: "navy" | "info" | "success" | "default" }> = {
  principal:       { label: "Principal",        desc: "Full access — all clients, billing, team",  variant: "navy"    },
  senior_associate: { label: "Senior Associate", desc: "Full access to assigned clients",            variant: "info"    },
  associate:       { label: "Associate",         desc: "Work on assigned clients — no billing",     variant: "success" },
  viewer:          { label: "Viewer",            desc: "Read-only access to assigned clients",       variant: "default" },
}

export default function AccountantTeamPage() {
  const { success } = useToast()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<FirmMember | null>(null)
  const [inviting, setInviting] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [inviteName, setInviteName] = useState("")
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("associate")

  const handleInvite = async () => {
    setInviting(true)
    await new Promise((r) => setTimeout(r, 800))
    setInviting(false)
    setInviteOpen(false); setInviteName(""); setInviteEmail("")
    success("Invitation Sent", `${inviteEmail} has been invited.`)
  }

  const handleRemove = async () => {
    setRemoving(true)
    await new Promise((r) => setTimeout(r, 600))
    setRemoving(false); setRemoveTarget(null)
    success("Member Removed", `${removeTarget?.name} has been removed.`)
  }

  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard", href: "/accountant/dashboard" }, { label: "Settings", href: "/accountant/settings" }, { label: "Team Members" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
          <p className="text-sm text-gray-500 mt-0.5">{MOCK_FIRM_TEAM.length} members · Assign clients to control access scope</p>
        </div>
        <Button size="sm" onClick={() => setInviteOpen(true)}><UserPlus className="w-4 h-4" />Invite Member</Button>
      </div>

      {/* Role cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {(Object.keys(roleCfg) as string[]).map((role) => (
          <div key={role} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-1">
              <Badge variant={roleCfg[role].variant}>{roleCfg[role].label}</Badge>
              <span className="text-lg font-bold text-gray-900">{MOCK_FIRM_TEAM.filter((m) => m.role === role).length}</span>
            </div>
            <p className="text-xs text-gray-400">{roleCfg[role].desc}</p>
          </div>
        ))}
      </div>

      {/* Members list */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="divide-y divide-gray-50">
          {MOCK_FIRM_TEAM.map((member) => (
            <div key={member.id} className="flex items-center gap-4 px-5 py-4">
              <div className="w-10 h-10 bg-[#1E3A5F] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                {getInitials(member.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-gray-900">{member.name}</p>
                  {member.role === "principal" && <Shield className="w-3.5 h-3.5 text-blue-600" />}
                </div>
                <p className="text-xs text-gray-500">{member.email}</p>
                {member.assignedClients.length > 0 ? (
                  <p className="text-xs text-blue-600 mt-0.5">{member.assignedClients.length} clients assigned</p>
                ) : (
                  <p className="text-xs text-gray-400 mt-0.5">No clients assigned</p>
                )}
              </div>
              <Badge variant={roleCfg[member.role].variant}>{roleCfg[member.role].label}</Badge>
              <Badge variant={member.status === "active" ? "success" : "warning"} dot>
                {member.status === "invited" ? "Pending" : "Active"}
              </Badge>
              {member.role !== "principal" && (
                <Button size="xs" variant="ghost" className="text-red-400 hover:text-red-600 hover:bg-red-50"
                  onClick={() => setRemoveTarget(member)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Invite modal */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)}
        title="Invite Team Member" size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleInvite} loading={inviting} disabled={!inviteEmail || !inviteName}>
              <Mail className="w-4 h-4" />Send Invitation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Full Name *" value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="Anjali Jain" required />
          <Input label="Email *" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="anjali@firm.com" required />
          <Select label="Role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}
            options={[
              { value: "senior_associate", label: "Senior Associate — full access to assigned clients" },
              { value: "associate", label: "Associate — work on assigned clients, no billing" },
              { value: "viewer", label: "Viewer — read-only access" },
            ]} />
          <Alert variant="info" icon>Assign specific clients to this member after they join. Only assigned clients will be visible to them.</Alert>
        </div>
      </Modal>

      <ConfirmDialog open={!!removeTarget} onClose={() => setRemoveTarget(null)} onConfirm={handleRemove}
        title="Remove Team Member" message={`Remove ${removeTarget?.name}? They will lose access to all assigned clients immediately.`}
        confirmLabel="Yes, Remove" variant="danger" loading={removing} />
    </AccountantLayout>
  )
}
