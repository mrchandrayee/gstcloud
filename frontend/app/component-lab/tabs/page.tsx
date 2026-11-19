"use client"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Preview, Section, CodeBlock } from "../_components/preview"

export default function TabsPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Tabs</h1>
        <p className="text-gray-500">Three tab variants for different contexts.</p>
      </div>

      <Section title="Pills (Default)">
        <Preview>
          <Tabs defaultValue="overview">
            <TabsList variant="pills">
              <TabsTrigger value="overview" variant="pills">Overview</TabsTrigger>
              <TabsTrigger value="invoices" variant="pills">Invoices</TabsTrigger>
              <TabsTrigger value="settings" variant="pills">Settings</TabsTrigger>
            </TabsList>
            <div className="mt-5">
              <TabsContent value="overview">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">Overview content — GSTIN details, status, activity summary.</p>
                </div>
              </TabsContent>
              <TabsContent value="invoices">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">Invoices list for this GSTIN.</p>
                </div>
              </TabsContent>
              <TabsContent value="settings">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">IRP credentials and API access settings.</p>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </Preview>
        <CodeBlock>{`<Tabs defaultValue="overview">
  <TabsList variant="pills">
    <TabsTrigger value="overview" variant="pills">Overview</TabsTrigger>
    <TabsTrigger value="invoices" variant="pills">Invoices</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">...</TabsContent>
  <TabsContent value="invoices">...</TabsContent>
</Tabs>`}</CodeBlock>
      </Section>

      <Section title="Underline (Page-level tabs)">
        <Preview>
          <Tabs defaultValue="credentials">
            <TabsList variant="underline" className="w-full">
              <TabsTrigger value="sandbox" variant="underline">Sandbox</TabsTrigger>
              <TabsTrigger value="credentials" variant="underline">Production</TabsTrigger>
              <TabsTrigger value="logs" variant="underline">API Logs</TabsTrigger>
              <TabsTrigger value="webhooks" variant="underline">Webhooks</TabsTrigger>
            </TabsList>
            <div className="mt-5">
              <TabsContent value="credentials">
                <p className="text-sm text-gray-600">Production environment credentials and configuration.</p>
              </TabsContent>
              <TabsContent value="sandbox">
                <p className="text-sm text-gray-600">Sandbox environment for safe testing.</p>
              </TabsContent>
              <TabsContent value="logs">
                <p className="text-sm text-gray-600">Recent API request logs.</p>
              </TabsContent>
              <TabsContent value="webhooks">
                <p className="text-sm text-gray-600">Webhook configuration and delivery history.</p>
              </TabsContent>
            </div>
          </Tabs>
        </Preview>
      </Section>

      <Section title="Solid (Toggle-style)">
        <Preview>
          <Tabs defaultValue="7d">
            <TabsList variant="solid">
              <TabsTrigger value="7d" variant="solid">7 Days</TabsTrigger>
              <TabsTrigger value="30d" variant="solid">30 Days</TabsTrigger>
              <TabsTrigger value="90d" variant="solid">90 Days</TabsTrigger>
            </TabsList>
            <div className="mt-5">
              <TabsContent value="7d">
                <div className="h-20 bg-gray-50 rounded-lg flex items-center justify-center">
                  <p className="text-sm text-gray-500">Chart for last 7 days</p>
                </div>
              </TabsContent>
              <TabsContent value="30d">
                <div className="h-20 bg-gray-50 rounded-lg flex items-center justify-center">
                  <p className="text-sm text-gray-500">Chart for last 30 days</p>
                </div>
              </TabsContent>
              <TabsContent value="90d">
                <div className="h-20 bg-gray-50 rounded-lg flex items-center justify-center">
                  <p className="text-sm text-gray-500">Chart for last 90 days</p>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </Preview>
      </Section>
    </div>
  )
}
