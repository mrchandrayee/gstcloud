"use client"
import { useState, useMemo } from "react"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { MOCK_PLATFORM_USERS, PlatformUser } from "@/lib/mock/admin"
import { getInitials } from "@/lib/utils"
import { UserPlus, Search, Shield, Trash2, Check, X } from "lucide-react"

const roleCfg: Record<string, { label: string; variant: "navy" | "info" | "success" | "warning" }> = {
  super_admin: { label: "Super Admin", variant: "navy" },
  operations: { label: "Operations", variant: "info" },
  support: { label: "Support", variant: "success" },
  finance: { label: "Finance", variant: "warning" },
}

const rolePermissions: Record<string, { label: string; perms: string[] }> = {
  super_admin: { label: "Super Admin", perms: ["Full platform access", "Manage all tenants", "Approve/reject production", "Manage admins", "Configure platform", "View audit log", "System health"] },
  operations: { label: "Operations", perms: ["View all tenants", "Suspend/reactivate tenants", "Approve/reject production", "Configure API providers", "View audit log"] },
  support: { label: "Support", perms: ["View tenant details", "Impersonate users (support)", "View audit log", "No billing access", "No production approval"] },
  finance: { label: "Finance", perms: ["View subscription plans", "Manage billing & invoices", "Manual adjustments", "Revenue reports", "No tenant data access"] },
}

export default function AdminUsersPage() {
  const { success } = useToast()
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("")
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviting, setInviting] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<PlatformUser | null>(null)
  const [removing, setRemoving] = useState(false)
  const [inviteName, setInviteName] = useState("")
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("support")

  const filtered = useMemo(() => {
    return MOCK_PLATFORM_USERS.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      }
      return true
    })
  }, [search, roleFilter])

  const handleInvite = async () => {
    setInviting(true); await new Promise((r) => setTimeout(r, 800))
    setInviting(false); setInviteOpen(false); setInviteName(""); setInviteEmail("")
    success("Admin Invited", `${inviteEmail} invited as ${roleCfg[inviteRole]?.label}. (Simulated)`)
  }

  const handleRemove = async () => {
    setRemoving(true); await new Promise((r) => setTimeout(r, 600))
    setRemoving(false); setRemoveTarget(null)
    success("Admin Removed", `${removeTarget?.name} removed. (Simulated)`)
  }

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Platform Users" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Admins</h1>
          <p className="text-sm text-gray-500 mt-0.5">{MOCK_PLATFORM_USERS.length} admin users · 2FA required for all admins</p>
        </div>
        <Button size="sm" onClick={() => setInviteOpen(true)}><UserPlus className="w-4 h-4" />Invite Admin</Button>
      </div>

      {/* Role permission matrix */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Admin Roles & Permissions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.keys(rolePermissions) as string[]).map((role) => (
            <div key={role} className="p-4 border border-gray-200 rounded-xl">
              <Badge variant={roleCfg[role].variant} className="mb-2">{rolePermissions[role].label}</Badge>
              <ul className="space-y-1.5 mt-2">
                {rolePermissions[role].perms.map((p) => (
                  <li key={p} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <Check className="w-3 h-3 text-green-500 shrink-0 mt-0.5" />{p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search name, email…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
            options={[{ value: "", label: "All Roles" }, { value: "super_admin", label: "Super Admin" }, { value: "operations", label: "Operations" }, { value: "support", label: "Support" }, { value: "finance", label: "Finance" }]} />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="divide-y divide-gray-50">
          {filtered.map((u) => (
            <div key={u.id} className="flex items-center gap-4 px-5 py-4">
              <div className="w-10 h-10 bg-[#1E3A5F] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">{getInitials(u.name)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-gray-900">{u.name}</p>
                  {u.twoFactorEnabled && <Shield className="w-3.5 h-3.5 text-green-500" />}
                </div>
                <p className="text-xs text-gray-500">{u.email}</p>
              </div>
              <Badge variant={roleCfg[u.role].variant}>{roleCfg[u.role].label}</Badge>
              <Badge variant={u.status === "active" ? "success" : "warning"} dot>{u.status === "invited" ? "Pending" : "Active"}</Badge>
              <span className="text-xs text-gray-400 hidden sm:block">{u.lastLogin === "—" ? "Never" : u.lastLogin.slice(0, 10)}</span>
              {u.role !== "super_admin" && (
                <Button size="xs" variant="ghost" className="text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => setRemoveTarget(u)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Platform Admin" size="sm"
        footer={<><Button variant="outline" size="sm" onClick={() => setInviteOpen(false)}>Cancel</Button><Button size="sm" onClick={handleInvite} loading={inviting} disabled={!inviteEmail || !inviteName}>Send Invitation</Button></>}>
        <div className="space-y-4">
          <Input label="Full Name *" value={inviteName} onChange={(e) => setInviteName(e.target.value)} required />
          <Input label="Email *" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required />
          <Select label="Role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}
            options={[{ value: "operations", label: "Operations — manage tenants, approve production" }, { value: "support", label: "Support — view tenants, impersonate users" }, { value: "finance", label: "Finance — manage billing, revenue reports" }]} />
          <p className="text-xs text-gray-400">All admin accounts require 2FA. The invitee will be prompted to set up 2FA on first login.</p>
        </div>
      </Modal>
      <ConfirmDialog open={!!removeTarget} onClose={() => setRemoveTarget(null)} onConfirm={handleRemove}
        title="Remove Admin" message={`Remove ${removeTarget?.name}? They will lose all platform access immediately.`}
        confirmLabel="Remove" variant="danger" loading={removing} />
    </AdminLayout>
  )
}
