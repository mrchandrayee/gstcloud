"use client"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Preview, Section } from "../_components/preview"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CopyButton } from "@/components/ui/copy-button"
import { FileText, Shield, ExternalLink } from "lucide-react"

export default function CardsPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Cards</h1>
        <p className="text-gray-500">Card variants for different content types.</p>
      </div>

      <Section title="Basic Card">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <Card>
              <CardHeader>
                <CardTitle>GSTIN Details</CardTitle>
                <CardDescription>ACME Technologies Private Limited</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">GSTIN</span>
                    <span className="font-mono font-medium">27AABCU9603R1ZM</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">State</span>
                    <span>Maharashtra</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Status</span>
                    <Badge variant="success" dot>Active</Badge>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="justify-between">
                <span className="text-xs text-gray-400">Added Jan 10, 2024</span>
                <Button size="xs" variant="ghost">View <ExternalLink className="w-3 h-3" /></Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>API Credentials</CardTitle>
                <CardDescription>Sandbox environment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Client ID</p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-mono bg-gray-50 border border-gray-100 px-2 py-1 rounded flex-1 truncate">
                        sandbox_cid_1234567890ab
                      </code>
                      <CopyButton text="sandbox_cid_1234567890ab" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Client Secret</p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-mono bg-gray-50 border border-gray-100 px-2 py-1 rounded flex-1">
                        ••••••••••••••••••••
                      </code>
                      <Button size="xs" variant="outline">Reveal</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button size="sm" variant="outline" className="w-full">Regenerate Secret</Button>
              </CardFooter>
            </Card>
          </div>
        </Preview>
      </Section>

      <Section title="Feature / Pricing Card">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { plan: "Starter", price: "₹999", period: "/month", features: ["5 GSTINs", "1,000 IRNs/month", "Sandbox access", "Email support"], highlight: false },
              { plan: "Growth", price: "₹2,999", period: "/month", features: ["25 GSTINs", "10,000 IRNs/month", "API Webhooks", "Priority support", "Analytics"], highlight: true },
              { plan: "Enterprise", price: "Custom", period: "", features: ["Unlimited GSTINs", "Unlimited IRNs", "Dedicated support", "Custom integration", "SLA guarantee"], highlight: false },
            ].map((p) => (
              <div
                key={p.plan}
                className={`rounded-xl border p-5 ${p.highlight ? "border-blue-600 shadow-lg shadow-blue-100 relative" : "border-gray-200"}`}
              >
                {p.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="info">Most Popular</Badge>
                  </div>
                )}
                <h3 className="font-semibold text-gray-900">{p.plan}</h3>
                <div className="mt-2 mb-4">
                  <span className="text-2xl font-bold text-gray-900">{p.price}</span>
                  <span className="text-gray-500 text-sm">{p.period}</span>
                </div>
                <ul className="space-y-1.5 mb-5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="w-4 h-4 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-xs">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Button className="w-full" variant={p.highlight ? "primary" : "outline"} size="sm">
                  Get Started
                </Button>
              </div>
            ))}
          </div>
        </Preview>
      </Section>
    </div>
  )
}
