"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/toast"
import { Settings, RefreshCw, ShieldAlert, CheckCircle2 } from "lucide-react"

export default function SandboxSettingsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [webhookUrl, setWebhookUrl] = useState("https://api.acmetech.com/webhooks/gst-sandbox")
  const [ipWhitelist, setIpWhitelist] = useState("103.21.244.0/24\n192.168.1.100")
  const [mockLatency, setMockLatency] = useState("30ms")

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "Sandbox", href: "/sandbox" },
            { label: "Sandbox Settings" },
          ]}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Sandbox Environment Settings</h1>
              <p className="text-xs text-slate-500">Configure simulator behavior, webhook endpoints, and test IP filters.</p>
            </div>
          </div>

          <Tabs defaultValue="config" className="space-y-4">
            <TabsList className="bg-slate-100 p-1 rounded-xl">
              <TabsTrigger value="config">Configuration</TabsTrigger>
              <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
              <TabsTrigger value="security">Security & IPs</TabsTrigger>
              <TabsTrigger value="reset">Reset Sandbox</TabsTrigger>
            </TabsList>

            <TabsContent value="config" className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Simulated Gateway Latency</label>
                <select
                  value={mockLatency}
                  onChange={(e) => setMockLatency(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  <option value="15ms">15ms (Ultra Fast Local)</option>
                  <option value="30ms">30ms (Average GSP Tunnel)</option>
                  <option value="150ms">150ms (Simulate High Load)</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer pt-2">
                  <input type="checkbox" defaultChecked className="rounded text-amber-600" />
                  <span className="text-xs text-slate-700 font-medium">Auto-generate QR code image payload in response</span>
                </label>
              </div>

              <div className="pt-4 flex justify-end">
                <Button size="sm" className="bg-amber-600 text-white font-semibold" onClick={() => toast("success", "Settings Saved")}>
                  Save Configuration
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="webhooks" className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Sandbox Webhook Destination URL</label>
                <input
                  type="url"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg font-mono"
                />
              </div>
              <Button size="sm" className="bg-amber-600 text-white font-semibold" onClick={() => toast("success", "Webhook Saved")}>
                Save Webhook
              </Button>
            </TabsContent>

            <TabsContent value="security" className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Whitelisted IP Addresses / CIDR</label>
                <textarea
                  rows={4}
                  value={ipWhitelist}
                  onChange={(e) => setIpWhitelist(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg font-mono"
                />
              </div>
              <Button size="sm" className="bg-amber-600 text-white font-semibold" onClick={() => toast("success", "IPs Updated")}>
                Update Whitelist
              </Button>
            </TabsContent>

            <TabsContent value="reset" className="space-y-4 pt-2">
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 space-y-2">
                <p className="font-bold">Caution: Reset Sandbox Data</p>
                <p>This will erase all test invoices, generated IRNs, and dummy GSTIN records in your sandbox environment.</p>
              </div>
              <Button
                variant="danger"
                size="sm"
                onClick={() => toast("info", "Sandbox Reset", "All test data restored to factory defaults.")}
              >
                Reset All Sandbox Data
              </Button>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  )
}
