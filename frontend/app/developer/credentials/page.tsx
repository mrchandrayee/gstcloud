"use client"
import { useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { Alert } from "@/components/feedback/alert"
import { OTPInput } from "@/components/forms/otp-input"
import { useToast } from "@/components/ui/toast"
import { MOCK_CREDENTIALS, MOCK_REVEALED_SECRET } from "@/lib/mock/developer"
import { ApiCredential } from "@/types/developer"
import { Copy, Eye, EyeOff, RefreshCw, Check, Download, AlertTriangle, Shield, Lock } from "lucide-react"

function CredentialField({ label, value, masked = false, monospace = true, hint }: {
  label: string; value: string; masked?: boolean; monospace?: boolean; hint?: string
}) {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const display = masked && !revealed ? "•".repeat(32) : value

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</label>
        {hint && <span className="text-xs text-gray-400">{hint}</span>}
      </div>
      <div className="flex items-center gap-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
        <code className={`flex-1 text-sm break-all ${monospace ? "font-mono" : ""} ${masked && !revealed ? "text-gray-400 tracking-widest" : "text-gray-900"}`}>
          {display}
        </code>
        <div className="flex items-center gap-1.5 shrink-0">
          {masked && (
            <button onClick={() => setRevealed((r) => !r)}
              className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-500 transition-colors"
              title={revealed ? "Hide" : "Reveal"}>
              {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          )}
          <button onClick={copy}
            className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-500 transition-colors"
            title="Copy to clipboard">
            {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  )
}

function CredentialPanel({ cred, isProduction }: { cred: ApiCredential; isProduction?: boolean }) {
  const { success } = useToast()
  const [regenModal, setRegenModal] = useState(false)
  const [otp, setOtp] = useState("")
  const [regening, setRegening] = useState(false)
  const [newSecret, setNewSecret] = useState<string | null>(null)
  const [secretCopied, setSecretCopied] = useState(false)

  const handleRegen = async (code: string) => {
    setRegening(true)
    await new Promise((r) => setTimeout(r, 1200))
    setRegening(false)
    setNewSecret(MOCK_REVEALED_SECRET)
  }

  const copyNew = () => {
    if (!newSecret) return
    navigator.clipboard.writeText(newSecret)
    setSecretCopied(true)
    setTimeout(() => setSecretCopied(false), 2000)
  }

  const closeRegen = () => {
    setRegenModal(false)
    setOtp("")
    setNewSecret(null)
    setSecretCopied(false)
    if (newSecret) success("Secret Updated", "Your new client secret is now active.")
  }

  return (
    <div className="space-y-5">
      {isProduction && (
        <Alert variant="error">
          <strong>Production credentials.</strong> These are live credentials. Rotating the secret will immediately invalidate all integrations using the old secret.
        </Alert>
      )}

      {/* Status + meta */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
            <Shield className="w-4.5 h-4.5 text-blue-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-gray-900">
                {isProduction ? "Production" : "Sandbox"} Credentials
              </p>
              <Badge variant="success" dot>Active</Badge>
            </div>
            <p className="text-xs text-gray-500">
              Created {cred.createdAt.slice(0, 10)} ·
              Last used {cred.lastUsedAt ? cred.lastUsedAt.slice(0, 10) : "Never"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Expires</p>
          <p className="text-xs font-medium text-gray-700">{cred.expiresAt?.slice(0, 10)}</p>
        </div>
      </div>

      {/* Credential fields */}
      <div className="space-y-4">
        <CredentialField
          label="Client ID"
          value={cred.clientId}
          hint="Safe to share with IAPFSAI support"
        />
        <CredentialField
          label="Client Secret"
          value={cred.clientSecret}
          masked
          hint="Never share or commit to source code"
        />
        <CredentialField
          label="Portal ID"
          value={cred.portalId}
          hint="Required for some API endpoints"
        />
      </div>

      {/* Base URLs */}
      <div className="p-4 border border-gray-200 rounded-xl">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">API Base URLs</p>
        <div className="space-y-2">
          <CredentialField
            label={isProduction ? "Production" : "Sandbox"}
            value={isProduction
              ? "https://api.iapfsai.com/v1"
              : "https://api.sandbox.iapfsai.com/v1"}
            monospace
          />
        </div>
      </div>

      {/* Regenerate */}
      <div className="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-xl">
        <div>
          <p className="text-sm font-semibold text-amber-900">Rotate Client Secret</p>
          <p className="text-xs text-amber-700 mt-0.5">
            Immediately invalidates the current secret. All running integrations will break until updated.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setRegenModal(true)}
          className="border-amber-300 text-amber-700 hover:bg-amber-100 shrink-0">
          <RefreshCw className="w-4 h-4" />
          Rotate Secret
        </Button>
      </div>

      {/* Regenerate modal */}
      <Modal
        open={regenModal}
        onClose={closeRegen}
        title="Rotate Client Secret"
        size="sm"
        footer={!newSecret ? undefined : (
          <Button onClick={closeRegen}>Done — I&apos;ve saved the secret</Button>
        )}
      >
        {!newSecret ? (
          <div className="space-y-4">
            <Alert variant="error" title="Irreversible action">
              The current secret will be <strong>immediately invalidated</strong>. All API calls using the old secret will fail until you update them.
            </Alert>
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Enter your 6-digit verification code to confirm</p>
              <div className="flex justify-center">
                <OTPInput length={6} value={otp} onChange={setOtp} onComplete={handleRegen} />
              </div>
              {regening && <p className="text-sm text-center text-gray-500 mt-3">Generating new secret…</p>}
              <p className="text-xs text-center text-gray-400 mt-2">Enter any 6 digits for the demo</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Alert variant="success" title="New secret generated">
              Copy and store this secret securely. <strong>It will not be shown again.</strong>
            </Alert>
            <div className="p-4 bg-gray-900 rounded-xl">
              <p className="text-xs text-gray-400 mb-2 font-mono">New Client Secret</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-sm font-mono text-green-400 break-all">{newSecret}</code>
                <button onClick={copyNew} className="shrink-0 p-1.5 hover:bg-gray-700 rounded-lg">
                  {secretCopied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-400" />}
                </button>
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full">
              <Download className="w-4 h-4" />
              Download Credentials PDF
            </Button>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default function CredentialsPage() {
  const sbCred = MOCK_CREDENTIALS.find((c) => c.environment === "sandbox")!
  const prCred = MOCK_CREDENTIALS.find((c) => c.environment === "production")

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "Credentials" }]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">API Credentials</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your API keys for sandbox and production environments.</p>
      </div>

      <div className="mb-5 p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800">
        <div className="flex gap-2">
          <Lock className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Security notice:</strong> Never expose your Client Secret in client-side code, public repositories, or logs.
            Use environment variables (<code className="font-mono bg-blue-100 px-1 rounded">IAPFSAI_CLIENT_SECRET</code>) and server-side API calls only.
          </div>
        </div>
      </div>

      <div className="max-w-2xl">
        <Tabs defaultValue="sandbox">
          <TabsList variant="underline" className="mb-6">
            <TabsTrigger value="sandbox" variant="underline">
              Sandbox
            </TabsTrigger>
            <TabsTrigger value="production" variant="underline">
              <span className="flex items-center gap-1.5">
                Production
                {prCred ? (
                  <Badge variant="success" className="text-xs">Active</Badge>
                ) : (
                  <Badge variant="warning" className="text-xs">Locked</Badge>
                )}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sandbox">
            <CredentialPanel cred={sbCred} />
          </TabsContent>

          <TabsContent value="production">
            {prCred ? (
              <CredentialPanel cred={prCred} isProduction />
            ) : (
              <div className="text-center py-12 bg-white border-2 border-dashed border-gray-200 rounded-2xl">
                <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-7 h-7 text-gray-400" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">Production Not Yet Available</h3>
                <p className="text-sm text-gray-500 mb-5 max-w-sm mx-auto">
                  Complete production onboarding and receive approval from IAPFSAI before production credentials are issued.
                </p>
                <Button size="sm" asChild>
                  <a href="/developer/production">Apply for Production Access</a>
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DeveloperLayout>
  )
}
