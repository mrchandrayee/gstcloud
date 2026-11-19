"use client"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ProgressBar } from "@/components/ui/progress"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { formatCurrency } from "@/lib/utils"

export default function DevBillingPage() {
  const { activeWorkspace } = useWorkspaceStore()
  const org = activeWorkspace?.organization
  const irnPct = org ? Math.round((org.irnUsed / org.irnLimit) * 100) : 0

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "Settings" }, { label: "Billing" }]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">API Billing</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your current plan and API usage</p>
      </div>
      <div className="max-w-xl space-y-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-900">Growth Plan</p>
              <p className="text-sm text-gray-500">₹2,999/month · Renews 1 Feb 2024</p>
            </div>
            <Badge variant="info">Current Plan</Badge>
          </div>
          <div className="space-y-3 pt-3 border-t border-gray-100">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-600">API Calls (IRNs)</span>
                <span className="font-medium">{org?.irnUsed?.toLocaleString("en-IN")} / {org?.irnLimit?.toLocaleString("en-IN")}</span>
              </div>
              <ProgressBar value={irnPct} color={irnPct >= 80 ? "amber" : "blue"} size="sm" />
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">View Billing History</Button>
          <Button size="sm">Upgrade Plan</Button>
        </div>
      </div>
    </DeveloperLayout>
  )
}
