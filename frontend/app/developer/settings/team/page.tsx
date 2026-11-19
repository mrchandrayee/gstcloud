"use client"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getInitials } from "@/lib/utils"
import { UserPlus } from "lucide-react"
import { useToast } from "@/components/ui/toast"

const MOCK_DEV_TEAM = [
  { id: "1", name: "Chandrayee Singh", email: "chandrayee@acmetech.com", role: "owner", lastActive: "2024-01-15" },
  { id: "2", name: "Amit Patel", email: "amit.patel@techsoft.com", role: "developer", lastActive: "2024-01-14" },
]

export default function DevTeamPage() {
  const { success } = useToast()
  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "Settings" }, { label: "Team" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Developer Team</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage who can access credentials and test APIs</p>
        </div>
        <Button size="sm" onClick={() => success("Invitation Sent", "Team member invited.")}><UserPlus className="w-4 h-4" />Invite Developer</Button>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden max-w-2xl">
        {MOCK_DEV_TEAM.map((m) => (
          <div key={m.id} className="flex items-center gap-4 px-5 py-4 border-b border-gray-50 last:border-0">
            <div className="w-9 h-9 bg-[#1E3A5F] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
              {getInitials(m.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900">{m.name}</p>
              <p className="text-xs text-gray-500">{m.email}</p>
            </div>
            <Badge variant={m.role === "owner" ? "navy" : "info"}>{m.role}</Badge>
            <span className="text-xs text-gray-400 hidden sm:block">{m.lastActive}</span>
          </div>
        ))}
      </div>
    </DeveloperLayout>
  )
}
