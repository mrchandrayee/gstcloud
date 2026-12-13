"use client"

import { useCallback, useEffect, useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { RefreshCw } from "lucide-react"

type Log={id:string;method:string;path:string;status_code:number;duration_ms:number|null;created_at:string}
export default function DeveloperLogsPage(){
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [logs,setLogs]=useState<Log[]>([])
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState("")
 const load=useCallback(async()=>{
  if(!organizationId)return
  setLoading(true);setError("")
  try{const result=await apiRequest<{success:true;logs:Log[]}>(`/api/developer/logs?organizationId=${encodeURIComponent(organizationId)}`);setLogs(result.logs)}
  catch(err){setError(err instanceof Error?err.message:"Unable to load API request logs.")}
  finally{setLoading(false)}
 },[organizationId])
 useEffect(()=>{void load()},[load])
 return(
  <DeveloperLayout breadcrumbs={[{label:"Dashboard",href:"/developer/dashboard"},{label:"API Logs"}]}>
   <PageHeader title="API request logs" subtitle="Persisted requests authenticated by your API credentials." actions={<Button size="sm" variant="outline" onClick={()=>void load()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button>}/>
   {error&&<Alert variant="error" className="mb-4">{error}</Alert>}
   <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
    {loading?<div className="p-10 text-center text-sm text-gray-500">Loading logs…</div>:logs.length===0?<div className="p-10 text-center text-sm text-gray-500">No API requests recorded yet. Call GET /v1/gstins or GET /v1/invoices using an active key.</div>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 text-left text-xs uppercase text-gray-500"><tr>{["Timestamp","Method","Path","Status","Duration"].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y">{logs.map(log=><tr key={log.id}><td className="px-4 py-3">{new Date(log.created_at).toLocaleString()}</td><td className="px-4 py-3 font-mono">{log.method}</td><td className="px-4 py-3 font-mono">{log.path}</td><td className="px-4 py-3">{log.status_code}</td><td className="px-4 py-3">{log.duration_ms===null?"—":`${log.duration_ms} ms`}</td></tr>)}</tbody></table></div>}
   </div>
  </DeveloperLayout>
 )
}
