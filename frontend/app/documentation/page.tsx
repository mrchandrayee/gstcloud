"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/toast"
import {
  BookOpen,
  Copy,
  Terminal,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Code2,
} from "lucide-react"

export default function DocumentationPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [selectedSection, setSelectedSection] = useState("auth")

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast("success", "Code Copied to Clipboard")
  }

  const curlCode = `curl -X POST https://api.iapfsai.com/api/v1/invoice/generate-irn \\
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "Version": "1.1",
    "DocDtls": { "Typ": "INV", "No": "INV/2025/001", "Dt": "15/01/2025" },
    "SellerDtls": { "Gstin": "27AABCU9603R1ZM", "LglNm": "ACME Technologies" },
    "BuyerDtls": { "Gstin": "29AAFCD5862R1ZR", "LglNm": "Tech Solutions" },
    "ValDtls": { "TotInvVal": 118000 }
  }'`

  const jsCode = `import axios from 'axios';

const generateIRN = async () => {
  const response = await axios.post('https://api.iapfsai.com/api/v1/invoice/generate-irn', {
    Version: '1.1',
    DocDtls: { Typ: 'INV', No: 'INV/2025/001', Dt: '15/01/2025' },
    SellerDtls: { Gstin: '27AABCU9603R1ZM', LglNm: 'ACME Technologies' },
    BuyerDtls: { Gstin: '29AAFCD5862R1ZR', LglNm: 'Tech Solutions' },
    ValDtls: { TotInvVal: 118000 }
  }, {
    headers: {
      'Authorization': 'Bearer ' + process.env.IAPFSAI_API_KEY,
      'Content-Type': 'application/json'
    }
  });

  console.log("IRN:", response.data.result.Irn);
};`

  const pythonCode = `import requests

url = "https://api.iapfsai.com/api/v1/invoice/generate-irn"
headers = {
    "Authorization": "Bearer YOUR_ACCESS_TOKEN",
    "Content-Type": "application/json"
}
payload = {
    "Version": "1.1",
    "DocDtls": {"Typ": "INV", "No": "INV/2025/001", "Dt": "15/01/2025"},
    "SellerDtls": {"Gstin": "27AABCU9603R1ZM", "LglNm": "ACME Technologies"},
    "BuyerDtls": {"Gstin": "29AAFCD5862R1ZR", "LglNm": "Tech Solutions"},
    "ValDtls": {"TotInvVal": 118000}
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`

  const phpCode = `<?php
$curl = curl_init();
curl_setopt_array($curl, [
  CURLOPT_URL => "https://api.iapfsai.com/api/v1/invoice/generate-irn",
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => json_encode([
    "Version" => "1.1",
    "DocDtls" => ["Typ" => "INV", "No" => "INV/2025/001", "Dt" => "15/01/2025"],
    "ValDtls" => ["TotInvVal" => 118000]
  ]),
  CURLOPT_HTTPHEADER => [
    "Authorization: Bearer YOUR_ACCESS_TOKEN",
    "Content-Type: application/json"
  ],
]);
$response = curl_exec($curl);
curl_close($curl);
echo $response;`

  const javaCode = `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("https://api.iapfsai.com/api/v1/invoice/generate-irn"))
    .header("Authorization", "Bearer YOUR_ACCESS_TOKEN")
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
    .build();

HttpResponse<String> response = HttpClient.newHttpClient()
    .send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.body());`

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "Developer", href: "/documentation" }, { label: "API Reference" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Developer API Documentation</h1>
            <p className="text-sm text-slate-500 mt-1">
              Official REST API documentation for GST e-invoicing, IRN generation, and E-Way bills.
            </p>
          </div>

          <Link href="/api-explorer">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
              <Terminal className="w-3.5 h-3.5 mr-1" /> Open Live Playground
            </Button>
          </Link>
        </div>

        {/* Studio Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Navigation Sidebar (3 Cols) */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm h-fit space-y-4 text-xs">
            <span className="font-bold text-slate-400 uppercase tracking-wider block text-[11px]">Guides & Topics</span>
            <div className="space-y-1">
              {[
                { id: "auth", name: "Authentication & Keys" },
                { id: "irn", name: "Generate IRN (E-Invoice)" },
                { id: "cancel", name: "Cancel IRN" },
                { id: "gstin", name: "GSTIN Entity Verification" },
                { id: "eway", name: "Generate E-Way Bill" },
                { id: "errors", name: "Standard Error Codes" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedSection(item.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg font-medium transition-colors ${
                    selectedSection === item.id
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          {/* Main Content Area (9 Cols) */}
          <div className="lg:col-span-9 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
            <div className="border-b pb-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  POST
                </span>
                <span className="font-mono text-sm font-bold text-slate-900">
                  /api/v1/invoice/generate-irn
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Transmits JSON e-invoice payload conforming to Government GSTN Schema v1.1 and returns signed IRN and QR code.
              </p>
            </div>

            {/* Code Examples Tabs */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Code Examples</h3>
                <span className="text-[11px] text-slate-400 font-mono">256-bit TLS Encrypted</span>
              </div>

              <Tabs defaultValue="curl" className="space-y-2">
                <TabsList className="bg-slate-100 p-1 rounded-xl">
                  <TabsTrigger value="curl">cURL</TabsTrigger>
                  <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                  <TabsTrigger value="python">Python</TabsTrigger>
                  <TabsTrigger value="php">PHP</TabsTrigger>
                  <TabsTrigger value="java">Java</TabsTrigger>
                </TabsList>

                <TabsContent value="curl" className="relative">
                  <pre className="p-4 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl overflow-x-auto leading-relaxed">
                    {curlCode}
                  </pre>
                  <button
                    onClick={() => copyCode(curlCode)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-white p-1"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </TabsContent>

                <TabsContent value="javascript" className="relative">
                  <pre className="p-4 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl overflow-x-auto leading-relaxed">
                    {jsCode}
                  </pre>
                  <button
                    onClick={() => copyCode(jsCode)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-white p-1"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </TabsContent>

                <TabsContent value="python" className="relative">
                  <pre className="p-4 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl overflow-x-auto leading-relaxed">
                    {pythonCode}
                  </pre>
                  <button
                    onClick={() => copyCode(pythonCode)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-white p-1"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </TabsContent>

                <TabsContent value="php" className="relative">
                  <pre className="p-4 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl overflow-x-auto leading-relaxed">
                    {phpCode}
                  </pre>
                  <button
                    onClick={() => copyCode(phpCode)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-white p-1"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </TabsContent>

                <TabsContent value="java" className="relative">
                  <pre className="p-4 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl overflow-x-auto leading-relaxed">
                    {javaCode}
                  </pre>
                  <button
                    onClick={() => copyCode(javaCode)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-white p-1"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </TabsContent>
              </Tabs>
            </div>

            {/* Error Codes Table */}
            <div className="pt-4 border-t space-y-3 text-xs">
              <h3 className="font-bold text-slate-800">Common Government Response Codes</h3>
              <div className="border rounded-xl overflow-hidden divide-y text-slate-700">
                <div className="p-3 bg-slate-50 flex justify-between font-mono font-semibold">
                  <span>200 SUCCESS</span>
                  <span className="font-sans font-normal">IRN registered & signed with QR code</span>
                </div>
                <div className="p-3 flex justify-between font-mono">
                  <span className="text-amber-600 font-bold">ERR_NIC_2150</span>
                  <span className="font-sans">Duplicate Document Number within Financial Year</span>
                </div>
                <div className="p-3 flex justify-between font-mono">
                  <span className="text-red-600 font-bold">ERR_NIC_2283</span>
                  <span className="font-sans">Buyer GSTIN is inactive or suspended on GST portal</span>
                </div>
                <div className="p-3 flex justify-between font-mono">
                  <span className="text-red-600 font-bold">403 FORBIDDEN</span>
                  <span className="font-sans">Source IP address not in registered static whitelist</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
