"use client"
import { useState } from "react"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Modal } from "@/components/ui/modal"
import { Alert } from "@/components/feedback/alert"
import { ProgressBar } from "@/components/ui/progress"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { formatCurrency } from "@/lib/utils"
import { CreditCard, Zap, Check, ArrowRight, Download } from "lucide-react"
import Link from "next/link"

const PLANS = [
  {
    id: "free", name: "Free", price: 0, period: "forever",
    gstins: 1, irns: 100, seats: 1,
    features: ["1 GSTIN", "100 IRNs/month", "Sandbox only", "Community support"],
  },
  {
    id: "starter", name: "Starter", price: 999, period: "per month",
    gstins: 3, irns: 1000, seats: 2,
    features: ["3 GSTINs", "1,000 IRNs/month", "Production access", "Email support"],
  },
  {
    id: "growth", name: "Growth", price: 2999, period: "per month",
    gstins: 25, irns: 10000, seats: 5,
    features: ["25 GSTINs", "10,000 IRNs/month", "Webhooks", "Priority support", "Analytics"],
    highlight: true,
  },
  {
    id: "enterprise", name: "Enterprise", price: null, period: "custom",
    gstins: 999, irns: 999999, seats: 999,
    features: ["Unlimited GSTINs", "Unlimited IRNs", "Dedicated support", "Custom SLA", "On-premise option"],
  },
]

const MOCK_INVOICES_BILLING = [
  { id: "INV-2024-001", date: "2024-01-01", amount: 2999, status: "paid", plan: "Growth" },
  { id: "INV-2023-012", date: "2023-12-01", amount: 2999, status: "paid", plan: "Growth" },
  { id: "INV-2023-011", date: "2023-11-01", amount: 2999, status: "paid", plan: "Growth" },
]

export default function BillingPage() {
  const { activeWorkspace } = useWorkspaceStore()
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const org = activeWorkspace?.organization
  const currentPlan = PLANS.find((p) => p.id === org?.plan) ?? PLANS[2]

  const irnPct = org ? Math.round((org.irnUsed / org.irnLimit) * 100) : 0
  const gstinPct = org ? Math.round((org.gstinCount / org.gstinLimit) * 100) : 0

  return (
    <BusinessLayout breadcrumbs={[
      { label: "Dashboard", href: "/business/dashboard" },
      { label: "Settings", href: "/business/settings" },
      { label: "Billing & Plan" },
    ]}>
      <PageHeader title="Billing & Plan" subtitle="Your subscription, usage and payment history" />

      {/* Current plan */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-base font-semibold text-gray-900">Current Plan</h2>
              <Badge variant="info">{currentPlan.name}</Badge>
            </div>
            <p className="text-sm text-gray-500">
              {currentPlan.price ? `₹${currentPlan.price.toLocaleString("en-IN")}/month` : "Custom pricing"} ·
              Renews 1 February 2024
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button size="sm" variant="outline" onClick={() => setUpgradeOpen(true)}>
              <Zap className="w-4 h-4" />
              Upgrade Plan
            </Button>
          </div>
        </div>

        {/* Usage */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-gray-100">
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-600">IRNs Used</span>
              <span className="font-medium">{org?.irnUsed?.toLocaleString("en-IN")} / {org?.irnLimit?.toLocaleString("en-IN")}</span>
            </div>
            <ProgressBar value={irnPct} color={irnPct >= 80 ? "amber" : "blue"} size="sm" />
            <p className="text-xs text-gray-400 mt-1">Resets on 1 Feb</p>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-600">GSTINs</span>
              <span className="font-medium">{org?.gstinCount} / {org?.gstinLimit}</span>
            </div>
            <ProgressBar value={gstinPct} color="blue" size="sm" />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-600">Team Seats</span>
              <span className="font-medium">{org?.seatCount} / {org?.seatLimit}</span>
            </div>
            <ProgressBar value={Math.round(((org?.seatCount ?? 0) / (org?.seatLimit ?? 1)) * 100)} color="blue" size="sm" />
          </div>
        </div>
      </div>

      {/* Payment method placeholder */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Payment Method</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-7 bg-gray-100 rounded border border-gray-200 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">•••• •••• •••• 4242</p>
              <p className="text-xs text-gray-500">Expires 12/26</p>
            </div>
          </div>
          <Button size="sm" variant="outline">Update Card</Button>
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Payments processed via Razorpay. IAPFSAI does not store card details.
          <span className="text-blue-500 ml-1">(Payment gateway placeholder — not live)</span>
        </p>
      </div>

      {/* Billing history */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Billing History</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {["Invoice", "Date", "Plan", "Amount", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {MOCK_INVOICES_BILLING.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="px-4 py-3.5 font-mono text-sm text-gray-700">{inv.id}</td>
                <td className="px-4 py-3.5 text-gray-500">{inv.date}</td>
                <td className="px-4 py-3.5">{inv.plan}</td>
                <td className="px-4 py-3.5 font-semibold">{formatCurrency(inv.amount)}</td>
                <td className="px-4 py-3.5">
                  <Badge variant="success" dot>Paid</Badge>
                </td>
                <td className="px-4 py-3.5">
                  <Button size="xs" variant="ghost"><Download className="w-3.5 h-3.5" />PDF</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Upgrade modal */}
      <Modal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        title="Upgrade Your Plan"
        description="Choose a plan that grows with your business"
        size="lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PLANS.filter((p) => p.id !== "free").map((plan) => (
            <div
              key={plan.id}
              className={`p-5 rounded-xl border-2 ${
                plan.highlight ? "border-blue-500 bg-blue-50" : "border-gray-200"
              } ${plan.id === currentPlan.id ? "opacity-60" : ""}`}
            >
              {plan.highlight && (
                <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full mb-2 inline-block">Most Popular</span>
              )}
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-gray-900">{plan.name}</h3>
                {plan.id === currentPlan.id && <Badge variant="success">Current</Badge>}
              </div>
              <p className="text-2xl font-bold text-gray-900 mb-1">
                {plan.price ? `₹${plan.price.toLocaleString("en-IN")}` : "Custom"}
                <span className="text-sm font-normal text-gray-500">/{plan.period}</span>
              </p>
              <ul className="space-y-1.5 mb-4">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-gray-700">
                    <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              {plan.id !== currentPlan.id && (
                plan.id === "enterprise" ? (
                  <Button variant="outline" size="sm" className="w-full">
                    Contact Sales <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                ) : (
                  <Button size="sm" className="w-full" onClick={() => setUpgradeOpen(false)}>
                    Upgrade to {plan.name}
                  </Button>
                )
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-4 text-center">
          Annual billing saves 2 months · All plans include a 14-day money-back guarantee
        </p>
      </Modal>
    </BusinessLayout>
  )
}
