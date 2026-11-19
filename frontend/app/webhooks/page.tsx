"use client"

import { useState } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { useToast } from "@/components/ui/toast"
import { Webhook, Eye, EyeOff, Copy, Play, CheckCircle2, RefreshCw } from "lucide-react"

export default function WebhooksPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [webhookUrl, setWebhookUrl] = useState("https://api.acmetech.com/webhooks/gst-events")
  const [secretKey] = useState("whsec_99af812903847102938471")
  const [showSecret, setShowSecret] = useState(false)
  const [testing, setTesting] = useState(false)

  const [deliveries] = useState([
    { id: "del_1", event: "invoice.irn_generated", status: "success", code: 200, time: "Today, 14:32:10", latency: "42ms" },
    { id: "del_2", event: "invoice.irn_cancelled", status: "success", code: 200, time: "Today, 11:20:00", latency: "38ms" },
    { id: "del_3", event: "ewaybill.generated", status: "success", code: 200, time: "Yesterday, 18:45:12", latency: "55ms" },
    { id: "del_4", event: "api.error_alert", status: "failed", code: 502, time: "Jan 12, 09:15:30", latency: "1200ms" },
  ])

  const handleTestPing = () => {
    setTesting(true)
    setTimeout(() => {
      setTesting(false)
      toast("success", "Webhook Delivered", "HTTP 200 OK received from your endpoint.")
    }, 800)
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "API Integration", href: "/api-explorer" }, { label: "Webhooks" }]} />

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Webhook Event Subscriptions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Receive real-time signed HTTP POST payloads whenever invoices are registered or cancelled.
          </p>
        </div>

        {/* Configuration Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Webhook Destination Endpoint *
              </label>
              <input
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border rounded-lg focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                HMAC Signing Secret
              </label>
              <div className="flex items-center gap-2">
                <input
                  type={showSecret ? "text" : "password"}
                  readOnly
                  value={secretKey}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border rounded-lg"
                />
                <Button variant="outline" size="sm" onClick={() => setShowSecret(!showSecret)}>
                  {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(secretKey)
                    toast("success", "Secret Copied")
                  }}
                >
                  <Copy className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-2">
                Subscribed Event Triggers
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  "invoice.irn_generated",
                  "invoice.irn_cancelled",
                  "ewaybill.generated",
                  "ewaybill.vehicle_updated",
                  "gstin.status_changed",
                  "gateway.quota_threshold_reached",
                ].map((event) => (
                  <label key={event} className="flex items-center gap-2 p-2.5 border rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-blue-600" />
                    <span className="font-mono text-[11px] text-slate-800">{event}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t flex justify-between items-center">
            <Button
              variant="outline"
              size="sm"
              disabled={testing}
              onClick={handleTestPing}
              className="text-xs font-semibold"
            >
              {testing ? "Pinging endpoint..." : "Send Test Ping"}
            </Button>
            <Button size="sm" className="bg-blue-600 text-white font-semibold px-6" onClick={() => toast("success", "Webhook Saved")}>
              Save Webhook Configuration
            </Button>
          </div>
        </div>

        {/* Deliveries Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Recent Webhook Deliveries</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b text-slate-500 uppercase font-semibold">
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">HTTP Response</th>
                  <th className="py-3 px-4">Delivery Time</th>
                  <th className="py-3 px-4">Latency</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deliveries.map((del) => (
                  <tr key={del.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-800">{del.event}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-700">HTTP {del.code}</td>
                    <td className="py-3 px-4 text-slate-500">{del.time}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{del.latency}</td>
                    <td className="py-3 px-4 text-right">
                      <StatusBadge status={del.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
