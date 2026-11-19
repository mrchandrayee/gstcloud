"use client"
import { BusinessLayout } from "@/components/layout/business/layout"
import { StatCard } from "@/components/data-display/stat-card"
import { DataTable } from "@/components/data-display/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { FileText, Building2, Truck, AlertTriangle, Plus, Search, Download, ArrowRight } from "lucide-react"
import Link from "next/link"

const mockRecentInvoices = [
  { id: "1", invoiceNo: "INV/2024/023", buyer: "Tech Solutions India LLP", gstin: "29AAFCD5862R1ZR", date: "2024-01-15", amount: "₹1,18,000", status: "generated" },
  { id: "2", invoiceNo: "INV/2024/022", buyer: "Global Traders Pvt Ltd", gstin: "07AAGFF2194N1Z1", date: "2024-01-14", amount: "₹59,000", status: "generated" },
  { id: "3", invoiceNo: "INV/2024/021", buyer: "Sunrise Enterprises", gstin: "24AABCG1234R1ZP", date: "2024-01-13", amount: "₹23,600", status: "cancelled" },
  { id: "4", invoiceNo: "INV/2024/020", buyer: "Metro Retail Ltd", gstin: "07AAGFF2194N1Z1", date: "2024-01-12", amount: "₹85,400", status: "generated" },
  { id: "5", invoiceNo: "INV/2024/019", buyer: "Nexus Corp Pvt Ltd", gstin: "29AAFCD5862R1ZR", date: "2024-01-11", amount: "₹42,100", status: "failed" },
]

const gstins = [
  { gstin: "27AABCU9603R1ZM", name: "ACME Technologies Pvt Ltd", state: "Maharashtra", status: "active" },
  { gstin: "29AAFCD5862R1ZR", name: "ACME Tech (KA Branch)", state: "Karnataka", status: "pending" },
]

export default function BusinessDashboardPage() {
  const { user, activeWorkspace } = useWorkspaceStore()
  const firstName = user?.name?.split(" ")[0] ?? "there"
  const org = activeWorkspace?.organization

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  const irnPct = org ? Math.round((org.irnUsed / org.irnLimit) * 100) : 0

  return (
    <BusinessLayout breadcrumbs={[{ label: "Dashboard" }]}>
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {greeting}, {firstName} 👋
          </h1>
          <p className="text-gray-500 mt-0.5 text-sm">
            {org?.name} · <span className="capitalize">{org?.plan} Plan</span>
          </p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Button asChild variant="outline" size="sm">
            <Link href="/business/gstins/add">
              <Plus className="w-4 h-4" />
              Add GSTIN
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/business/invoices/create">
              <Plus className="w-4 h-4" />
              Create Invoice
            </Link>
          </Button>
        </div>
      </div>

      {/* Pending action alert */}
      <Alert variant="warning" className="mb-6" dismissible>
        <strong>1 GSTIN pending verification.</strong>{" "}
        <Link href="/business/gstins" className="text-amber-800 underline font-medium">
          Verify now
        </Link>{" "}
        to start generating invoices for 29AAFCD5862R1ZR.
      </Alert>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Invoices This Month" value="23"
          subtitle="₹14,20,000 total value" icon={FileText} iconColor="blue"
          trend={{ value: 12, label: "vs last month" }} />
        <StatCard title="Active GSTINs" value="2"
          subtitle="1 pending verification" icon={Building2} iconColor="navy"
          onClick={() => {}} />
        <StatCard title="E-Way Bills Active" value="8"
          subtitle="3 expiring within 24h" icon={Truck} iconColor="amber" />
        <StatCard title="Pending Actions" value="1"
          subtitle="GSTIN verification needed" icon={AlertTriangle} iconColor="red"
          onClick={() => {}} />
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
        {/* Recent invoices */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">Recent Invoices</h2>
              <Link href="/business/invoices" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {["Invoice No.", "Buyer", "Date", "Amount", "Status"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {mockRecentInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => {}}>
                      <td className="px-4 py-3 text-sm font-medium text-blue-600">{inv.invoiceNo}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 max-w-32 truncate">{inv.buyer}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{inv.date}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{inv.amount}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={inv.status === "generated" ? "success" : inv.status === "cancelled" ? "default" : "error"}
                          dot
                        >
                          {inv.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-4">
          {/* GSTINs */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">My GSTINs</h2>
              <Link href="/business/gstins" className="text-sm text-blue-600 font-medium">View all</Link>
            </div>
            <div className="space-y-2">
              {gstins.map((g) => (
                <div key={g.gstin} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs font-mono text-gray-700 font-medium">{g.gstin}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{g.state}</p>
                  </div>
                  <Badge variant={g.status === "active" ? "success" : "warning"} dot>
                    {g.status === "active" ? "Active" : "Pending OTP"}
                  </Badge>
                </div>
              ))}
              <Link
                href="/business/gstins/add"
                className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-200 rounded-lg text-sm text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add GSTIN
              </Link>
            </div>
          </div>

          {/* IRN Quota */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h2 className="text-base font-semibold text-gray-900 mb-3">Monthly Usage</h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-600">IRNs Generated</span>
                  <span className="font-medium text-gray-900">847 / 10,000</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: "8.47%" }} />
                </div>
                <p className="text-xs text-gray-400 mt-1">8% quota used this month</p>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-600">GSTINs</span>
                  <span className="font-medium text-gray-900">2 / 25</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: "8%" }} />
                </div>
              </div>
            </div>
          </div>

          {/* Filing reminders */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h2 className="text-base font-semibold text-gray-900 mb-3">Upcoming Filings</h2>
            <div className="space-y-2.5">
              {[
                { type: "GSTR-1", date: "11 Feb 2024", urgency: "normal" },
                { type: "GSTR-3B", date: "20 Feb 2024", urgency: "normal" },
              ].map((f) => (
                <div key={f.type} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    <span className="text-sm font-medium text-gray-900">{f.type}</span>
                  </div>
                  <span className="text-xs text-gray-500">{f.date}</span>
                </div>
              ))}
              <p className="text-xs text-gray-400">These are informational reminders only.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Create Invoice", href: "/business/invoices/create", icon: FileText, color: "blue" },
            { label: "Search IRN", href: "/irn-search", icon: Search, color: "navy" },
            { label: "E-Way Bill", href: "/business/eway-bills", icon: Truck, color: "amber" },
            { label: "Download Report", href: "/business/reports", icon: Download, color: "green" },
          ].map((a) => (
            <Link
              key={a.label}
              href={a.href}
              className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group"
            >
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <a.icon className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">{a.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </BusinessLayout>
  )
}
