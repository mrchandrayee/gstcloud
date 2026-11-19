"use client"
import { Badge } from "@/components/ui/badge"
import { Preview, Section, CodeBlock } from "../_components/preview"

export default function BadgesPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Badges & Tags</h1>
        <p className="text-gray-500">Semantic status indicators and category tags.</p>
      </div>

      <Section title="Variants">
        <Preview>
          <div className="flex flex-wrap gap-3">
            <Badge variant="default">Default</Badge>
            <Badge variant="success">Active</Badge>
            <Badge variant="warning">Pending</Badge>
            <Badge variant="error">Failed</Badge>
            <Badge variant="info">Info</Badge>
            <Badge variant="purple">Premium</Badge>
            <Badge variant="navy">Enterprise</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
        </Preview>
        <CodeBlock>{`<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="error">Failed</Badge>
<Badge variant="info">Info</Badge>`}</CodeBlock>
      </Section>

      <Section title="With Dot Indicator">
        <Preview>
          <div className="flex flex-wrap gap-3">
            <Badge variant="success" dot>Operational</Badge>
            <Badge variant="warning" dot>Degraded</Badge>
            <Badge variant="error" dot>Offline</Badge>
            <Badge variant="info" dot>Maintenance</Badge>
          </div>
        </Preview>
        <CodeBlock>{`<Badge variant="success" dot>Operational</Badge>
<Badge variant="warning" dot>Degraded</Badge>`}</CodeBlock>
      </Section>

      <Section title="Sizes">
        <Preview>
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="success" size="sm">Small (default)</Badge>
            <Badge variant="success" size="md">Medium</Badge>
          </div>
        </Preview>
      </Section>

      <Section title="In Context — GSTIN Status">
        <Preview>
          <div className="space-y-3">
            {[
              { gstin: "27AABCU9603R1ZM", name: "ACME Technologies Pvt Ltd", status: "success" as const },
              { gstin: "29AAFCD5862R1ZR", name: "Tech Solutions India LLP", status: "warning" as const },
              { gstin: "07AAGFF2194N1Z1", name: "Global Traders Pvt Ltd", status: "error" as const },
            ].map((item) => (
              <div key={item.gstin} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500 font-mono">{item.gstin}</p>
                </div>
                <Badge variant={item.status} dot>
                  {item.status === "success" ? "Active" : item.status === "warning" ? "Pending OTP" : "Verification Failed"}
                </Badge>
              </div>
            ))}
          </div>
        </Preview>
      </Section>
    </div>
  )
}
