"use client"
import { useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { Alert } from "@/components/feedback/alert"
import { EmptyState } from "@/components/ui/empty-state"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/toast"
import { MOCK_WEBHOOKS, MOCK_DELIVERIES } from "@/lib/mock/developer"
import { Webhook, WebhookEvent } from "@/types/developer"
import { CopyButton } from "@/components/ui/copy-button"
import { Plus, Webhook as WebhookIcon, Play, Trash2, Pause, CheckCircle, XCircle, RefreshCw } from "lucide-react"

const ALL_EVENTS: WebhookEvent[] = [
  "irn.generated", "irn.cancelled", "ewb.generated", "ewb.cancelled",
  "gstin.verified", "production.approved", "production.rejected",
]

export default function WebhooksPage() {
  const { success, error: toastError } = useToast()
  const [addOpen, setAddOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Webhook | null>(null)
  const [testTarget, setTestTarget] = useState<Webhook | null>(null)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<"success" | "failed" | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Add form state
  const [url, setUrl] = useState("")
  const [desc, setDesc] = useState("")
  const [selectedEvents, setSelectedEvents] = useState<WebhookEvent[]>(["irn.generated"])
  const [adding, setAdding] = useState(false)

  const toggleEvent = (ev: WebhookEvent) =>
    setSelectedEvents((p) => p.includes(ev) ? p.filter((e) => e !== ev) : [...p, ev])

  const handleAdd = async () => {
    setAdding(true)
    await new Promise((r) => setTimeout(r, 800))
    setAdding(false)
    setAddOpen(false)
    setUrl(""); setDesc("")
    setSelectedEvents(["irn.generated"])
    success("Webhook Added", `Endpoint registered for ${selectedEvents.length} event(s).`)
  }

  const handleTest = async () => {
    setTesting(true)
    setTestResult(null)
    await new Promise((r) => setTimeout(r, 1500))
    setTesting(false)
    const ok = Math.random() > 0.2
    setTestResult(ok ? "success" : "failed")
    if (!ok) toastError("Test Failed", "Endpoint returned a non-2xx response.")
  }

  const handleDelete = async () => {
    setDeleting(true)
    await new Promise((r) => setTimeout(r, 600))
    setDeleting(false)
    setDeleteTarget(null)
    success("Webhook Deleted", "Endpoint has been removed.")
  }

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "Webhooks" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Webhooks</h1>
          <p className="text-sm text-gray-500 mt-0.5">Receive real-time notifications for API events</p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="w-4 h-4" />Add Endpoint
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Webhook list */}
        <div className="lg:col-span-2 space-y-4">
          {MOCK_WEBHOOKS.length === 0 ? (
            <EmptyState icon={WebhookIcon} title="No webhooks configured"
              description="Add an endpoint to receive real-time event notifications."
              action={<Button size="sm" onClick={() => setAddOpen(true)}><Plus className="w-4 h-4" />Add Endpoint</Button>} />
          ) : (
            MOCK_WEBHOOKS.map((wh) => (
              <div key={wh.id} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={wh.status === "active" ? "success" : "warning"} dot>
                        {wh.status}
                      </Badge>
                      {wh.failureCount > 0 && (
                        <Badge variant="error">{wh.failureCount} failures</Badge>
                      )}
                    </div>
                    <code className="text-sm font-mono text-gray-900 break-all">{wh.url}</code>
                    {wh.description && <p className="text-xs text-gray-500 mt-0.5">{wh.description}</p>}
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <Button size="xs" variant="outline" onClick={() => setTestTarget(wh)}>
                      <Play className="w-3.5 h-3.5" />Test
                    </Button>
                    <Button size="xs" variant="ghost" className="text-red-400 hover:text-red-600 hover:bg-red-50"
                      onClick={() => setDeleteTarget(wh)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {wh.events.map((ev) => (
                    <code key={ev} className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-mono">{ev}</code>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100">
                  <span>{wh.successCount} delivered · {wh.failureCount} failed</span>
                  <span>Last triggered: {wh.lastTriggeredAt?.slice(0, 16).replace("T", " ") ?? "Never"}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Delivery log */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Recent Deliveries</h3>
          <div className="space-y-3">
            {MOCK_DELIVERIES.map((d) => (
              <div key={d.id} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                {d.status === "delivered"
                  ? <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  : <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />}
                <div className="min-w-0 flex-1">
                  <code className="text-xs font-mono text-gray-700 block">{d.event}</code>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs font-medium ${d.status === "delivered" ? "text-green-600" : "text-red-600"}`}>
                      {d.status === "delivered" ? `HTTP ${d.httpStatus}` : d.error?.slice(0, 25)}
                    </span>
                    {d.responseTimeMs && <span className="text-xs text-gray-400">{d.responseTimeMs}ms</span>}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{d.timestamp.slice(11, 16)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add webhook modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)}
        title="Add Webhook Endpoint" description="Configure a URL to receive event notifications"
        size="md"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} loading={adding} disabled={!url || selectedEvents.length === 0}>
              Add Endpoint
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <Input label="Endpoint URL *" type="url" value={url} onChange={(e) => setUrl(e.target.value)}
            placeholder="https://api.yourapp.com/webhooks/iapfsai" required />
          <Input label="Description (optional)" value={desc} onChange={(e) => setDesc(e.target.value)}
            placeholder="Production webhook" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Events <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ALL_EVENTS.map((ev) => (
                <label key={ev} className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition-all ${selectedEvents.includes(ev) ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                  <input type="checkbox" checked={selectedEvents.includes(ev)} onChange={() => toggleEvent(ev)}
                    className="rounded border-gray-300 text-blue-600" />
                  <code className="text-xs font-mono text-gray-700">{ev}</code>
                </label>
              ))}
            </div>
          </div>
          <Alert variant="info">
            IAPFSAI signs all webhook payloads with a secret. Verify the <code className="font-mono text-xs bg-blue-100 px-1 rounded">x-iapfsai-signature</code> header on your server.
          </Alert>
        </div>
      </Modal>

      {/* Test modal */}
      <Modal open={!!testTarget} onClose={() => { setTestTarget(null); setTestResult(null) }}
        title="Test Webhook"
        description={testTarget?.url}
        size="sm"
      >
        <div className="space-y-4">
          {!testResult && !testing && (
            <div>
              <p className="text-sm text-gray-600 mb-4">
                We will send a test <code className="font-mono bg-gray-100 px-1 rounded text-xs">irn.generated</code> event to your endpoint.
              </p>
              <Button onClick={handleTest} className="w-full">
                <Play className="w-4 h-4" />Send Test Event
              </Button>
            </div>
          )}
          {testing && (
            <div className="text-center py-4">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-2" />
              <p className="text-sm text-gray-600">Sending test event…</p>
            </div>
          )}
          {testResult === "success" && (
            <Alert variant="success" title="Test Successful">
              Your endpoint responded with HTTP 200. Webhook is working correctly.
            </Alert>
          )}
          {testResult === "failed" && (
            <Alert variant="error" title="Test Failed">
              Your endpoint returned a non-2xx response. Check your server logs.
            </Alert>
          )}
        </div>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete Webhook" message={`Remove ${deleteTarget?.url}? No further events will be delivered to this endpoint.`}
        confirmLabel="Delete" variant="danger" loading={deleting} />
    </DeveloperLayout>
  )
}
