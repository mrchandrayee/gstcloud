"use client"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Badge } from "@/components/ui/badge"
import { Check, X } from "lucide-react"

const ROLES = ["Owner", "Admin", "Accountant", "Viewer"]

const PERMISSIONS = [
  { group: "Invoices", items: [
    { label: "Create Invoice",          owner: true,  admin: true,  accountant: true,  viewer: false },
    { label: "Cancel IRN",              owner: true,  admin: true,  accountant: true,  viewer: false },
    { label: "View Invoices",           owner: true,  admin: true,  accountant: true,  viewer: true  },
    { label: "Download Invoice PDF",    owner: true,  admin: true,  accountant: true,  viewer: true  },
    { label: "Export Invoice Report",   owner: true,  admin: true,  accountant: true,  viewer: false },
  ]},
  { group: "GSTINs", items: [
    { label: "Add GSTIN",               owner: true,  admin: true,  accountant: false, viewer: false },
    { label: "Verify GSTIN (OTP)",      owner: true,  admin: true,  accountant: false, viewer: false },
    { label: "Configure IRP",           owner: true,  admin: true,  accountant: false, viewer: false },
    { label: "View GSTINs",             owner: true,  admin: true,  accountant: true,  viewer: true  },
    { label: "Remove GSTIN",            owner: true,  admin: false, accountant: false, viewer: false },
  ]},
  { group: "E-Way Bills", items: [
    { label: "Generate E-Way Bill",     owner: true,  admin: true,  accountant: true,  viewer: false },
    { label: "Cancel E-Way Bill",       owner: true,  admin: true,  accountant: true,  viewer: false },
    { label: "View E-Way Bills",        owner: true,  admin: true,  accountant: true,  viewer: true  },
  ]},
  { group: "Reports", items: [
    { label: "View Reports",            owner: true,  admin: true,  accountant: true,  viewer: true  },
    { label: "Export Reports",          owner: true,  admin: true,  accountant: true,  viewer: false },
  ]},
  { group: "Team & Settings", items: [
    { label: "Invite Team Members",     owner: true,  admin: true,  accountant: false, viewer: false },
    { label: "Remove Team Members",     owner: true,  admin: false, accountant: false, viewer: false },
    { label: "Edit Company Profile",    owner: true,  admin: true,  accountant: false, viewer: false },
    { label: "Manage Billing & Plans",  owner: true,  admin: false, accountant: false, viewer: false },
    { label: "Grant Accountant Access", owner: true,  admin: true,  accountant: false, viewer: false },
  ]},
]

const ROLE_COLORS: Record<string, "navy" | "info" | "success" | "default"> = {
  Owner: "navy", Admin: "info", Accountant: "success", Viewer: "default",
}

export default function RolesPage() {
  return (
    <BusinessLayout breadcrumbs={[
      { label: "Dashboard", href: "/business/dashboard" },
      { label: "Settings", href: "/business/settings" },
      { label: "Roles & Permissions" },
    ]}>
      <PageHeader
        title="Roles & Permissions"
        subtitle="What each role can do in your workspace. Roles are fixed — assign the right role when inviting members."
      />

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase w-64">Permission</th>
                {ROLES.map((r) => (
                  <th key={r} className="px-4 py-3.5 text-center text-xs font-semibold uppercase">
                    <Badge variant={ROLE_COLORS[r]}>{r}</Badge>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((group) => (
                <>
                  <tr key={group.group} className="bg-gray-50/50">
                    <td colSpan={5} className="px-5 py-2.5">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{group.group}</span>
                    </td>
                  </tr>
                  {group.items.map((perm) => (
                    <tr key={perm.label} className="border-t border-gray-50 hover:bg-gray-50/50">
                      <td className="px-5 py-3 text-sm text-gray-700">{perm.label}</td>
                      {[perm.owner, perm.admin, perm.accountant, perm.viewer].map((allowed, idx) => (
                        <td key={idx} className="px-4 py-3 text-center">
                          {allowed ? (
                            <div className="inline-flex items-center justify-center w-6 h-6 bg-green-50 rounded-full">
                              <Check className="w-3.5 h-3.5 text-green-600" />
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-center w-6 h-6 bg-gray-50 rounded-full">
                              <X className="w-3.5 h-3.5 text-gray-300" />
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </BusinessLayout>
  )
}
