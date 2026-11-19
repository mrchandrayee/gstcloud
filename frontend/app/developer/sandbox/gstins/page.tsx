"use client"
import { useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { Alert } from "@/components/feedback/alert"
import { OTPInput } from "@/components/forms/otp-input"
import { useToast } from "@/components/ui/toast"
import { MOCK_SANDBOX_GSTINS, simulateApiCall } from "@/lib/mock/developer"
import { SandboxGSTIN } from "@/types/developer"
import { Plus, TestTube, Trash2, CheckCircle, XCircle } from "lucide-react"

const STATES = [
  { value: "27", label: "Maharashtra" }, { value: "29", label: "Karnataka" },
  { value: "07", label: "Delhi" }, { value: "24", label: "Gujarat" },
  { value: "33", label: "Tamil Nadu" }, { value: "09", label: "Uttar Pradesh" },
]
const TYPES = [
  { value: "Regular", label: "Regular Taxpayer" }, { value: "Composition", label: "Composition Scheme" },
  { value: "SEZ", label: "SEZ Unit" },
]

export default function SandboxGSTINsPage() {
  const { success } = useToast()
  const [addType, setAddType] = useState<"dummy" | "real" | null>(null)
  const [removeTarget, setRemoveTarget] = useState<SandboxGSTIN | null>(null)

  // Dummy GSTIN form
  const [dummyState, setDummyState] = useState("27")
  const [dummyTaxType, setDummyTaxType] = useState("Regular")
  const [dummyUsername, setDummyUsername] = useState("")
  const [dummyPassword, setDummyPassword] = useState("")
  const [adding, setAdding] = useState(false)
  const [addedDummy, setAddedDummy] = useState<string | null>(null)

  // Real GSTIN form
  const [realGstin, setRealGstin] = useState("")
  const [realOtp, setRealOtp] = useState("")
  const [realStep, setRealStep] = useState<"input" | "otp" | "done">("input")

  const handleAddDummy = async () => {
    setAdding(true)
    await new Promise((r) => setTimeout(r, 900))
    const stateCode = dummyState
    const fakeGstin = `${stateCode}SANDBOX${Math.floor(Math.random() * 90000 + 10000)}Z1`
    setAddedDummy(fakeGstin)
    setAdding(false)
  }

  const handleDummyDone = () => {
    setAddType(null)
    setAddedDummy(null)
    setDummyUsername("")
    setDummyPassword("")
    success("Test GSTIN Added", `Dummy GSTIN ${addedDummy} is ready for sandbox testing.`)
  }

  const handleRealOTP = async (code: string) => {
    await new Promise((r) => setTimeout(r, 800))
    setRealStep("done")
  }

  const handleRealDone = () => {
    setAddType(null)
    setRealStep("input")
    setRealGstin("")
    setRealOtp("")
    success("Real GSTIN Added", `${realGstin} is now active in sandbox.`)
  }

  const handleRemove = async () => {
    await new Promise((r) => setTimeout(r, 600))
    setRemoveTarget(null)
    success("GSTIN Removed", "Test GSTIN has been removed from sandbox.")
  }

  return (
    <DeveloperLayout breadcrumbs={[
      { label: "Dashboard", href: "/developer/dashboard" },
      { label: "Sandbox", href: "/developer/sandbox" },
      { label: "Test GSTINs" },
    ]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Test GSTINs</h1>
          <p className="text-sm text-gray-500 mt-0.5">GSTINs available for sandbox API testing</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setAddType("dummy")}>
            <Plus className="w-4 h-4" />Auto-generate Dummy
          </Button>
          <Button size="sm" onClick={() => setAddType("real")}>
            <Plus className="w-4 h-4" />Add Real GSTIN
          </Button>
        </div>
      </div>

      <Alert variant="info" className="mb-5">
        <strong>Dummy GSTINs</strong> are auto-generated for testing. <strong>Real GSTINs</strong> use your actual GSTIN in the sandbox environment. Both types work with all sandbox APIs.
      </Alert>

      {/* GSTIN list */}
      <div className="space-y-3">
        {MOCK_SANDBOX_GSTINS.map((gstin) => (
          <div key={gstin.id} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
                  <TestTube className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <code className="font-mono font-semibold text-gray-900">{gstin.gstin}</code>
                    <Badge variant={gstin.type === "dummy" ? "warning" : "info"}>{gstin.type}</Badge>
                    <Badge variant="success" dot>Active</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5">{gstin.tradeName} · {gstin.state}</p>
                  {gstin.username && (
                    <p className="text-xs font-mono text-gray-400 mt-0.5">IRP: {gstin.username}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <div className="hidden sm:grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: "OTP", done: gstin.otpVerified },
                    { label: "IRP", done: gstin.irpConfigured },
                    { label: "API", done: gstin.apiAccessEnabled },
                  ].map((s) => (
                    <div key={s.label} className="text-center">
                      <div className="flex justify-center mb-0.5">
                        {s.done
                          ? <CheckCircle className="w-4 h-4 text-green-500" />
                          : <XCircle className="w-4 h-4 text-gray-300" />}
                      </div>
                      <p className="text-xs text-gray-400">{s.label}</p>
                    </div>
                  ))}
                </div>
                <Button size="xs" variant="ghost"
                  onClick={() => setRemoveTarget(gstin)}
                  className="text-red-400 hover:text-red-600 hover:bg-red-50">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}

        {MOCK_SANDBOX_GSTINS.length === 0 && (
          <div className="text-center py-12 bg-white border-2 border-dashed border-gray-200 rounded-xl">
            <TestTube className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No test GSTINs yet. Add one to start testing.</p>
          </div>
        )}
      </div>

      {/* Add Dummy GSTIN modal */}
      <Modal open={addType === "dummy"} onClose={() => { setAddType(null); setAddedDummy(null) }}
        title="Auto-generate Dummy GSTIN"
        description="Create a synthetic GSTIN for sandbox testing"
        size="sm"
        footer={!addedDummy
          ? <><Button variant="outline" size="sm" onClick={() => setAddType(null)}>Cancel</Button>
              <Button size="sm" onClick={handleAddDummy} loading={adding} disabled={!dummyUsername || !dummyPassword}>Generate GSTIN</Button></>
          : <Button size="sm" onClick={handleDummyDone}>Done</Button>
        }
      >
        {!addedDummy ? (
          <div className="space-y-4">
            <Select label="State" value={dummyState} onChange={(e) => setDummyState(e.target.value)}
              options={STATES} />
            <Select label="Taxpayer Type" value={dummyTaxType} onChange={(e) => setDummyTaxType(e.target.value)}
              options={TYPES} />
            <Input label="IRP Username *" value={dummyUsername} onChange={(e) => setDummyUsername(e.target.value)}
              placeholder="sandbox_test_001" required />
            <Input label="IRP Password *" type="password" value={dummyPassword}
              onChange={(e) => setDummyPassword(e.target.value)} required />
          </div>
        ) : (
          <div className="space-y-4">
            <Alert variant="success" title="Dummy GSTIN Generated">
              Your test GSTIN is ready to use in sandbox API calls.
            </Alert>
            <div className="p-4 bg-gray-50 rounded-xl space-y-2 text-sm">
              <div><span className="text-gray-500">GSTIN: </span><code className="font-mono font-bold">{addedDummy}</code></div>
              <div><span className="text-gray-500">State: </span>{STATES.find((s) => s.value === dummyState)?.label}</div>
              <div><span className="text-gray-500">Type: </span>{dummyTaxType}</div>
              <div><span className="text-gray-500">Username: </span>{dummyUsername}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Real GSTIN modal */}
      <Modal open={addType === "real"} onClose={() => { setAddType(null); setRealStep("input") }}
        title="Add Real GSTIN to Sandbox"
        description="Use your actual GSTIN for more realistic testing"
        size="sm"
      >
        {realStep === "input" && (
          <div className="space-y-4">
            <Alert variant="warning">Your real GSTIN will only be used in the sandbox. No production API calls will be made.</Alert>
            <Input label="GSTIN *" value={realGstin} onChange={(e) => setRealGstin(e.target.value.toUpperCase())} placeholder="27AABCU9603R1ZM" required />
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setAddType(null)}>Cancel</Button>
              <Button onClick={() => setRealStep("otp")} disabled={realGstin.length !== 15}>Send OTP</Button>
            </div>
          </div>
        )}
        {realStep === "otp" && (
          <div className="space-y-4">
            <Alert variant="info">OTP sent to signatory contact for {realGstin}. Enter any 6 digits for the demo.</Alert>
            <div className="flex justify-center">
              <OTPInput length={6} value={realOtp} onChange={setRealOtp} onComplete={handleRealOTP} />
            </div>
          </div>
        )}
        {realStep === "done" && (
          <div className="space-y-4">
            <Alert variant="success" title="GSTIN Verified">{realGstin} is now available in sandbox.</Alert>
            <Button className="w-full" onClick={handleRealDone}>Done</Button>
          </div>
        )}
      </Modal>

      {/* Remove confirm */}
      <ConfirmDialog
        open={!!removeTarget} onClose={() => setRemoveTarget(null)} onConfirm={handleRemove}
        title="Remove Test GSTIN"
        message={`Remove ${removeTarget?.gstin} from sandbox? Any test data for this GSTIN will also be removed.`}
        confirmLabel="Remove" variant="danger"
      />
    </DeveloperLayout>
  )
}
