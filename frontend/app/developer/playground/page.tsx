"use client"

import { useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { Play, Copy, Loader2 } from "lucide-react"

export default function DeveloperPlaygroundPage(){
 const [apiKey,setApiKey]=useState("")
 const [endpoint,setEndpoint]=useState("/v1/gstins")
 const [loading,setLoading]=useState(false)
 const [response,setResponse]=useState<unknown>(null)
 const [error,setError]=useState("")
 const execute=async()=>{
  setLoading(true);setError("");setResponse(null)
  try{
   const result=await apiRequest<unknown>(endpoint,{headers:{"X-API-Key":apiKey}})
   setResponse(result)
  }catch(err){setError(err instanceof Error?err.message:"API request failed.")}
  finally{setLoading(false)}
 }
 return(
  <DeveloperLayout breadcrumbs={[{label:"Dashboard",href:"/developer/dashboard"},{label:"API Playground"}]}>
   <PageHeader title="API playground" subtitle="Send a real request to the implemented IAPFSAI v1 API using your own credential."/>
   <div className="grid gap-5 lg:grid-cols-2">
    <section className="rounded-xl border border-gray-200 bg-white p-5">
     <h2 className="mb-4 font-semibold">Request</h2>
     <div className="space-y-4">
      <Input label="API key" type="password" value={apiKey} onChange={(event)=>setApiKey(event.target.value)} placeholder="iapfsai_…"/>
      <Select label="Endpoint" value={endpoint} onChange={(event)=>setEndpoint(event.target.value)} options={[{value:"/v1/gstins",label:"GET /v1/gstins"},{value:"/v1/invoices",label:"GET /v1/invoices"}]}/>
      <div className="rounded-lg bg-slate-950 p-3 text-xs text-slate-100"><p className="text-slate-400">GET https://gstapi.iapfsai.com{endpoint}</p><p className="mt-2">X-API-Key: ••••••••••••••••</p></div>
      <Button onClick={()=>void execute()} loading={loading} disabled={!apiKey.trim()}><Play className="mr-2 h-4 w-4"/>Send request</Button>
     </div>
    </section>
    <section className="rounded-xl border border-gray-200 bg-white p-5">
     <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Response</h2>{response!==null&&<Button size="xs" variant="outline" onClick={()=>void navigator.clipboard.writeText(JSON.stringify(response,null,2))}><Copy className="mr-1 h-3.5 w-3.5"/>Copy JSON</Button>}</div>
     {loading?<div className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin"/>Calling live API…</div>:error?<Alert variant="error">{error}</Alert>:response!==null?<pre className="max-h-[520px] overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-emerald-200">{JSON.stringify(response,null,2)}</pre>:<p className="text-sm text-gray-500">No request sent yet. This playground does not simulate API responses.</p>}
    </section>
   </div>
   <Alert variant="info" className="mt-5">The current API is read-only and returns records stored in your organization. GSTN, IRP and E-Way Bill government operations are not exposed through these endpoints.</Alert>
  </DeveloperLayout>
 )
}
