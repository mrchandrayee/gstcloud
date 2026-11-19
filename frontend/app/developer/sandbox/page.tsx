"use client"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert } from "@/components/feedback/alert"
import { StatCard } from "@/components/data-display/stat-card"
import { MOCK_SANDBOX_GSTINS, MOCK_CREDENTIALS, MOCK_API_LOGS } from "@/lib/mock/developer"
import { FlaskConical, TestTube, Key, Terminal, CheckCircle, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function SandboxPage() {
  const sbCred = MOCK_CREDENTIALS.find((c) => c.environment === "sandbox")
  const sbLogs = MOCK_API_LOGS.filter((l) => l.environment === "sandbox")

  const checklist = [
    { label: "Sandbox credentials generated", done: !!sbCred },
    { label: "At least one test GSTIN added", done: MOCK_SANDBOX_GSTINS.length > 0 },
    { label: "Successfully generated an IRN", done: sbLogs.some((l) => l.endpoint.includes("/invoice/generate") && l.statusCode === 200) },
    { label: "Tested GSTIN lookup API", done: sbLogs.some((l) => l.endpoint.includes("/gstin/") && l.statusCode === 200) },
  ]
  const doneCount = checklist.filter((c) => c.done).length

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "Sandbox" }]}>
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center">
            <FlaskConical className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Sandbox Environment</h1>
            <p className="text-sm text-gray-500 mt-0.5">Test your integration safely — no real GST submissions</p>
          </div>
        </div>
        <Badge variant="warning" className="text-sm px-3 py-1">SANDBOX</Badge>
      </div>

      <Alert variant="info" className="mb-6">
        The Sandbox environment is a full replica of Production. All API responses are mock data.
        No calls are submitted to GSTN, IRP, or any government system.
      </Alert>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <StatCard title="Test GSTINs" value={MOCK_SANDBOX_GSTINS.length} icon={TestTube} iconColor="amber" />
        <StatCard title="Sandbox Calls" value={sbLogs.length} iconColor="blue" />
        <StatCard title="Errors" value={sbLogs.filter((l) => l.statusCode >= 400).length} iconColor="red" />
        <StatCard title="Setup Progress" value={`${doneCount}/${checklist.length}`} iconColor="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Getting started checklist */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Getting Started Checklist</h2>
          <div className="space-y-3">
            {checklist.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${item.done ? "bg-green-500" : "bg-gray-200"}`}>
                  {item.done ? (
                    <CheckCircle className="w-4 h-4 text-white" />
                  ) : (
                    <span className="text-xs text-gray-500 font-bold">{i + 1}</span>
                  )}
                </div>
                <span className={`text-sm ${item.done ? "text-gray-900 line-through decoration-gray-400" : "text-gray-700"}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(doneCount / checklist.length) * 100}%` }} />
            </div>
            <p className="text-xs text-gray-500">{doneCount} of {checklist.length} steps complete</p>
          </div>
        </div>

        {/* Quick links */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Links</h2>
          <div className="space-y-2">
            {[
              { label: "Manage Test GSTINs", href: "/developer/sandbox/gstins", icon: TestTube, desc: "Add dummy or real GSTINs for testing" },
              { label: "View Credentials", href: "/developer/credentials", icon: Key, desc: "Client ID and secret for sandbox" },
              { label: "Open API Playground", href: "/developer/playground", icon: Terminal, desc: "Test API calls interactively" },
              { label: "View Request Logs", href: "/developer/logs", icon: FlaskConical, desc: "See all sandbox API calls" },
            ].map((item) => (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all group">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-blue-100">
                  <item.icon className="w-4 h-4 text-gray-600 group-hover:text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{item.label}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </DeveloperLayout>
  )
}
