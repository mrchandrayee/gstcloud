"use client"
import { useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MOCK_DOC_SECTIONS } from "@/lib/mock/developer"
import { DocEndpoint, DocSection } from "@/types/developer"
import { CopyButton } from "@/components/ui/copy-button"
import { cn } from "@/lib/utils"
import { ChevronRight } from "lucide-react"

const METHOD_STYLES: Record<string, string> = {
  GET: "bg-green-50 text-green-700 border-green-200",
  POST: "bg-blue-50 text-blue-700 border-blue-200",
  PUT: "bg-amber-50 text-amber-700 border-amber-200",
  DELETE: "bg-red-50 text-red-700 border-red-200",
}

function CodeTab({ curl, js, python }: { curl?: string; js?: string; python?: string }) {
  const [lang, setLang] = useState<"curl" | "js" | "python">("curl")
  const code = lang === "curl" ? curl : lang === "js" ? js : python
  if (!code && !curl && !js && !python) return null

  return (
    <div className="rounded-xl overflow-hidden border border-gray-200">
      <div className="flex items-center justify-between bg-gray-900 px-4 py-2">
        <div className="flex gap-1">
          {[{ id: "curl", label: "cURL" }, { id: "js", label: "JavaScript" }, { id: "python", label: "Python" }].map((l) => (
            <button key={l.id} onClick={() => setLang(l.id as typeof lang)}
              className={cn("px-3 py-1 rounded-md text-xs font-medium transition-colors",
                lang === l.id ? "bg-white/15 text-white" : "text-gray-400 hover:text-gray-200"
              )}>
              {l.label}
            </button>
          ))}
        </div>
        <CopyButton text={code ?? ""} />
      </div>
      <pre className="bg-gray-950 text-green-400 text-xs font-mono p-4 overflow-x-auto max-h-56 leading-relaxed">
        {code ?? "// No example available"}
      </pre>
    </div>
  )
}

function EndpointCard({ ep }: { ep: DocEndpoint }) {
  const [open, setOpen] = useState(false)

  return (
    <div className={cn("border rounded-xl overflow-hidden transition-all", open ? "border-blue-200" : "border-gray-200")}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn("w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-gray-50 transition-colors", open && "bg-blue-50")}
      >
        <span className={cn("text-xs font-bold px-2 py-0.5 rounded border shrink-0", METHOD_STYLES[ep.method])}>
          {ep.method}
        </span>
        <code className="text-sm font-mono text-gray-700 flex-1">{ep.path}</code>
        <span className={cn("text-sm font-medium", open ? "text-blue-700" : "text-gray-700")}>{ep.title}</span>
        <ChevronRight className={cn("w-4 h-4 text-gray-400 transition-transform shrink-0", open && "rotate-90")} />
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-gray-100 space-y-5">
          <p className="text-sm text-gray-600 mt-4">{ep.description}</p>

          <div className="flex items-center gap-2">
            {ep.authRequired ? (
              <Badge variant="warning">🔒 Auth Required</Badge>
            ) : (
              <Badge variant="success">🔓 No Auth</Badge>
            )}
          </div>

          {ep.requestParams && ep.requestParams.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Parameters</h4>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      {["Name", "Type", "Required", "Description"].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-gray-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {ep.requestParams.map((p) => (
                      <tr key={p.name}>
                        <td className="px-3 py-2 font-mono text-blue-700">{p.name}</td>
                        <td className="px-3 py-2 text-gray-600">{p.type}</td>
                        <td className="px-3 py-2">
                          {p.required ? <Badge variant="error">Required</Badge> : <Badge variant="default">Optional</Badge>}
                        </td>
                        <td className="px-3 py-2 text-gray-700">{p.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ep.requestBody && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Request Body</h4>
                <pre className="bg-gray-50 border border-gray-200 text-xs font-mono p-3 rounded-xl overflow-x-auto max-h-48 text-gray-800">
                  {JSON.stringify(ep.requestBody, null, 2)}
                </pre>
              </div>
            )}
            {ep.responseBody && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Response</h4>
                <pre className="bg-gray-50 border border-gray-200 text-xs font-mono p-3 rounded-xl overflow-x-auto max-h-48 text-gray-800">
                  {JSON.stringify(ep.responseBody, null, 2)}
                </pre>
              </div>
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Code Examples</h4>
            <CodeTab curl={ep.curlExample} js={ep.jsExample} python={ep.pythonExample} />
          </div>

          {ep.errorCodes && ep.errorCodes.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Error Codes</h4>
              <div className="space-y-2">
                {ep.errorCodes.map((e) => (
                  <div key={e.code} className="p-3 bg-red-50 border border-red-100 rounded-lg text-xs">
                    <code className="font-mono font-bold text-red-700">{e.code}</code>
                    <p className="text-red-600 mt-0.5">{e.message}</p>
                    <p className="text-gray-600 mt-1">→ {e.resolution}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState("authentication")

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "API Documentation" }]}>
      <div className="grid grid-cols-12 gap-6">
        {/* Left nav */}
        <aside className="col-span-3">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden sticky top-20">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Contents</p>
            </div>
            <nav className="p-2">
              {/* Static sections first */}
              {["getting-started", "rate-limits", "errors", "versioning"].map((id) => (
                <button key={id} onClick={() => setActiveSection(id)}
                  className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                    activeSection === id ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-gray-50"
                  )}>
                  {id.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </button>
              ))}
              <div className="my-2 border-t border-gray-100" />
              {MOCK_DOC_SECTIONS.map((sec) => (
                <button key={sec.id} onClick={() => setActiveSection(sec.id)}
                  className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                    activeSection === sec.id ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-gray-50"
                  )}>
                  {sec.title}
                  {sec.endpoints && (
                    <span className="ml-2 text-xs text-gray-400">({sec.endpoints.length})</span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main content */}
        <main className="col-span-9 space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">API Reference</h1>
            <p className="text-gray-500">
              IAPFSAI GST Cloud REST API v1 ·{" "}
              <span className="text-blue-600 font-mono text-sm">https://api.sandbox.iapfsai.com/v1</span>
            </p>
          </div>

          {/* Getting Started */}
          {(activeSection === "getting-started" || activeSection === "authentication") && (
            <section id="getting-started" className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Getting Started</h2>
                <p className="text-gray-600 text-sm leading-relaxed">
                  The IAPFSAI GST Cloud API lets you generate IRNs, cancel invoices, generate E-Way Bills, and look up GSTIN details programmatically.
                  All API calls must use HTTPS. The sandbox base URL is <code className="font-mono bg-gray-100 px-1 rounded text-xs">https://api.sandbox.iapfsai.com/v1</code>.
                </p>
              </div>

              <div className="p-5 bg-blue-50 border border-blue-200 rounded-xl">
                <h3 className="font-semibold text-blue-900 mb-3">Quick Start (5 minutes)</h3>
                <ol className="space-y-2 text-sm text-blue-800 list-decimal list-inside">
                  <li>Get your Sandbox credentials from the <a href="/developer/credentials" className="underline">Credentials</a> page</li>
                  <li>Call <code className="font-mono bg-blue-100 px-1 rounded">POST /v1/auth/token</code> to get an access token</li>
                  <li>Include the token as <code className="font-mono bg-blue-100 px-1 rounded">Authorization: Bearer TOKEN</code> in all requests</li>
                  <li>Add a <a href="/developer/sandbox/gstins" className="underline">Test GSTIN</a> to your sandbox</li>
                  <li>Call <code className="font-mono bg-blue-100 px-1 rounded">POST /v1/invoice/generate</code> with the invoice payload</li>
                </ol>
              </div>

              {/* Base URLs */}
              <div>
                <h3 className="text-base font-semibold text-gray-900 mb-3">Base URLs</h3>
                <div className="space-y-2">
                  {[
                    { env: "Sandbox", url: "https://api.sandbox.iapfsai.com/v1", badge: "warning" as const },
                    { env: "Production", url: "https://api.iapfsai.com/v1", badge: "success" as const },
                  ].map((b) => (
                    <div key={b.env} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <Badge variant={b.badge}>{b.env}</Badge>
                      <code className="font-mono text-sm text-gray-700 flex-1">{b.url}</code>
                      <CopyButton text={b.url} />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Rate Limits */}
          {activeSection === "rate-limits" && (
            <section id="rate-limits">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Rate Limits</h2>
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b">
                    <tr>{["Plan", "Requests/minute", "Requests/month", "Burst limit"].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {[
                      ["Free", "10", "100", "20"],
                      ["Starter", "60", "1,000", "120"],
                      ["Growth", "300", "10,000", "600"],
                      ["Enterprise", "Custom", "Unlimited", "Custom"],
                    ].map(([plan, rpm, rpm2, burst]) => (
                      <tr key={plan}><td className="px-4 py-3 font-medium">{plan}</td><td className="px-4 py-3">{rpm}</td><td className="px-4 py-3">{rpm2}</td><td className="px-4 py-3">{burst}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-gray-500 mt-3">Rate limit headers are included in every response: <code className="font-mono bg-gray-100 px-1 rounded text-xs">x-ratelimit-limit</code>, <code className="font-mono bg-gray-100 px-1 rounded text-xs">x-ratelimit-remaining</code></p>
            </section>
          )}

          {/* Error Codes */}
          {activeSection === "errors" && (
            <section id="errors">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Error Codes</h2>
              <p className="text-sm text-gray-600 mb-5">All errors follow the same format: <code className="font-mono bg-gray-100 px-1 rounded">{`{ "success": false, "error": { "code": "ERROR_CODE", "message": "..." } }`}</code></p>
              <div className="space-y-2">
                {[
                  { code: "UNAUTHORIZED", status: 401, desc: "Missing or invalid access token" },
                  { code: "FORBIDDEN", status: 403, desc: "Client not authorized for this GSTIN" },
                  { code: "INVALID_GSTIN", status: 422, desc: "GSTIN format invalid or not registered" },
                  { code: "DUPLICATE_IRN", status: 409, desc: "IRN already exists for this invoice" },
                  { code: "CANCEL_WINDOW_EXPIRED", status: 422, desc: "24-hour IRN cancellation window has expired" },
                  { code: "IRP_UNAVAILABLE", status: 503, desc: "IRP server temporarily unavailable — retry after 30s" },
                  { code: "QUOTA_EXCEEDED", status: 429, desc: "Monthly API quota exhausted — upgrade plan" },
                  { code: "RATE_LIMITED", status: 429, desc: "Too many requests per minute" },
                ].map((e) => (
                  <div key={e.code} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg">
                    <code className="font-mono text-xs font-bold text-red-700 w-44 shrink-0">{e.code}</code>
                    <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono text-gray-600 shrink-0">HTTP {e.status}</span>
                    <p className="text-sm text-gray-600">{e.desc}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* API Versioning */}
          {activeSection === "versioning" && (
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-4">API Versioning</h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                The API version is included in the URL path (<code className="font-mono bg-gray-100 px-1 rounded">/v1/</code>). Breaking changes will be released under a new version. The old version will be supported for 12 months after a new version is released.
              </p>
              <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm">
                <div className="flex justify-between mb-2"><span className="text-gray-500">Current version</span><Badge variant="success">v1 (stable)</Badge></div>
                <div className="flex justify-between"><span className="text-gray-500">Upcoming</span><Badge variant="info">v2 (beta Q2 2024)</Badge></div>
              </div>
            </section>
          )}

          {/* API Sections */}
          {MOCK_DOC_SECTIONS.map((sec) =>
            activeSection === sec.id ? (
              <section key={sec.id} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">{sec.title}</h2>
                  <p className="text-gray-600 text-sm">{sec.description}</p>
                </div>
                {sec.endpoints?.map((ep) => <EndpointCard key={ep.id} ep={ep} />)}
              </section>
            ) : null
          )}
        </main>
      </div>
    </DeveloperLayout>
  )
}
