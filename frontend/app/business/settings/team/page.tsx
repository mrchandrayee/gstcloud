"use client"
import { useState } from "react"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { Alert } from "@/components/feedback/alert"
import { useToast } from "@/components/ui/toast"
import { MOCK_TEAM } from "@/lib/mock/business"
import { TeamMember, BusinessRole } from "@/types/business"
import { getInitials } from "@/lib/utils"
import { UserPlus, Mail, Trash2, Shield, ChevronDown } from "lucide-react"

const roleCfg: Record<BusinessRole, { label: string; desc: string; variant: "info" | "success" | "warning" | "default" | "navy" }> = {
  owner:      { label: "Owner",      desc: "Full access including billing",         variant: "navy"    },
  admin:      { label: "Admin",      desc: "Manage invoices and GSTINs",            variant: "info"    },
  accountant: { label: "Accountant", desc: "Create and view invoices only",         variant: "success" },
  viewer:     { label: "Viewer",     desc: "Read-only access to invoices/reports",  variant: "default" },
}

export default function TeamPage() {
  const { success, error: toastError } = useToast()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null)
  const [inviteName, setInviteName] = useState("")
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<BusinessRole>("viewer")
  const [inviting, setInviting] = useState(false)
  const [removing, setRemoving] = useState(false)

  const handleInvite = async () => {
    if (!inviteEmail || !inviteName) return
    setInviting(true)
    await new Promise((r) => setTimeout(r, 900))
    setInviting(false)
    setInviteOpen(false)
    setInviteName("")
    setInviteEmail("")
    success("Invitation Sent", `${inviteEmail} has been invited as ${roleCfg[inviteRole].label}.`)
  }

  const handleRemove = async () => {
    setRemoving(true)
    await new Promise((r) => setTimeout(r, 800))
    setRemoving(false)
    setRemoveTarget(null)
    success("Member Removed", `${removeTarget?.name} has been removed from the workspace.`)
  }

  return (
    <BusinessLayout breadcrumbs={[
      { label: "Dashboard", href: "/business/dashboard" },
      { label: "Settings", href: "/business/settings" },
      { label: "Team Members" },
    ]}>
      <PageHeader
        title="Team Members"
        subtitle={`${MOCK_TEAM.length} members · Growth Plan allows up to 5`}
        actions={
          <Button size="sm" onClick={() => setInviteOpen(true)}>
            <UserPlus className="w-4 h-4" />
            Invite Member
          </Button>
        }
      />

      {/* Role summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {(Object.keys(roleCfg) as BusinessRole[]).map((role) => (
          <div key={role} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-1">
              <Badge variant={roleCfg[role].variant}>{roleCfg[role].label}</Badge>
              <span className="text-lg font-bold text-gray-900">
                {MOCK_TEAM.filter((m) => m.role === role).length}
              </span>
            </div>
            <p className="text-xs text-gray-400">{roleCfg[role].desc}</p>
          </div>
        ))}
      </div>

      {/* Members list */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Members</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {MOCK_TEAM.map((member) => (
            <div key={member.id} className="flex items-center gap-4 px-5 py-4">
              <div className="w-10 h-10 bg-[#1E3A5F] rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0">
                {getInitials(member.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-gray-900">{member.name}</p>
                  {member.role === "owner" && (
                    <Shield className="w-3.5 h-3.5 text-blue-600" />
                  )}
                </div>
                <p className="text-xs text-gray-500">{member.email}</p>
                {member.lastActive && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    Last active: {member.lastActive.slice(0, 10)}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Badge variant={roleCfg[member.role].variant}>
                  {roleCfg[member.role].label}
                </Badge>
                <Badge variant={member.status === "active" ? "success" : "warning"} dot>
                  {member.status === "invited" ? "Pending" : "Active"}
                </Badge>
                {member.role !== "owner" && (
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => setRemoveTarget(member)}
                    className="text-red-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invite modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Team Member"
        description="They will receive an email with instructions to join."
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleInvite} loading={inviting}
              disabled={!inviteEmail || !inviteName}>
              <Mail className="w-4 h-4" />
              Send Invitation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Full Name *" value={inviteName}
            onChange={(e) => setInviteName(e.target.value)} placeholder="Priya Sharma" required />
          <Input label="Work Email *" type="email" value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)} placeholder="priya@company.com" required />
          <Select
            label="Role"
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value as BusinessRole)}
            options={[
              { value: "admin", label: "Admin — Manage invoices & GSTINs" },
              { value: "accountant", label: "Accountant — Create & view invoices" },
              { value: "viewer", label: "Viewer — Read-only access" },
            ]}
          />
          <Alert variant="info" icon>
            {inviteRole === "admin" && "Admins can manage all invoices, GSTINs and team members (except billing)."}
            {inviteRole === "accountant" && "Accountants can create and view invoices and generate e-way bills."}
            {inviteRole === "viewer" && "Viewers can only read invoices and reports. They cannot create or modify anything."}
          </Alert>
        </div>
      </Modal>

      {/* Remove confirm */}
      <ConfirmDialog
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemove}
        title="Remove Team Member"
        message={`Remove ${removeTarget?.name} from this workspace? They will lose all access immediately.`}
        confirmLabel="Yes, Remove"
        variant="danger"
        loading={removing}
      />
    </BusinessLayout>
  )
}
