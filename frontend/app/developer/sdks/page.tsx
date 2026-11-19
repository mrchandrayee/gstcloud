"use client"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { CopyButton } from "@/components/ui/copy-button"
import { Badge } from "@/components/ui/badge"

const SDKS = [
  {
    lang: "JavaScript / Node.js",
    install: "npm install @iapfsai/gst-sdk",
    version: "1.2.0",
    status: "stable",
    snippet: `import { IapfsaiGST } from '@iapfsai/gst-sdk'

const client = new IapfsaiGST({
  clientId: process.env.IAPFSAI_CLIENT_ID,
  clientSecret: process.env.IAPFSAI_CLIENT_SECRET,
  environment: 'sandbox', // or 'production'
})

// Generate IRN
const result = await client.invoice.generate({
  gstin: '29AABCT1332L1ZF',
  invoiceNumber: 'INV/2024/001',
  // ... full invoice payload
})
console.log(result.irn)`,
  },
  {
    lang: "Python",
    install: "pip install iapfsai-gst",
    version: "1.1.3",
    status: "stable",
    snippet: `from iapfsai_gst import IapfsaiGST

client = IapfsaiGST(
    client_id=os.environ['IAPFSAI_CLIENT_ID'],
    client_secret=os.environ['IAPFSAI_CLIENT_SECRET'],
    environment='sandbox'
)

result = client.invoice.generate(
    gstin='29AABCT1332L1ZF',
    invoice_number='INV/2024/001',
    # ... full invoice payload
)
print(result['irn'])`,
  },
]

export default function SDKsPage() {
  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "SDKs & Code" }]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">SDKs & Code Libraries</h1>
        <p className="text-sm text-gray-500 mt-0.5">Official client libraries for IAPFSAI GST Cloud APIs</p>
      </div>
      <div className="space-y-5 max-w-3xl">
        {SDKS.map((sdk) => (
          <div key={sdk.lang} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <h3 className="text-base font-semibold text-gray-900">{sdk.lang}</h3>
                <Badge variant="success" dot>v{sdk.version} stable</Badge>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Installation</p>
                <div className="flex items-center gap-2 bg-gray-900 rounded-xl px-4 py-3">
                  <code className="text-green-400 text-sm font-mono flex-1">$ {sdk.install}</code>
                  <CopyButton text={sdk.install} />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Quick Start</p>
                <div className="relative">
                  <pre className="bg-gray-950 text-green-400 text-xs font-mono p-4 rounded-xl overflow-x-auto leading-relaxed">
                    {sdk.snippet}
                  </pre>
                  <div className="absolute top-3 right-3">
                    <CopyButton text={sdk.snippet} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-sm text-blue-700">
          <p className="font-medium mb-1">More SDKs Coming Soon</p>
          <p>Java, PHP, Go, and Ruby SDKs are in development. Use the REST API directly in the meantime.</p>
        </div>
      </div>
    </DeveloperLayout>
  )
}
